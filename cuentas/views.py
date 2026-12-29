from pathlib import Path
import re
import secrets
 
from django.contrib.auth import authenticate
from django.core.files.base import ContentFile
from django.core.files.storage import FileSystemStorage
from django.http import FileResponse, Http404  # [CAMBIO] Para servir archivos del aviso
from django.utils import timezone
from imagekit import ImageSpec
from PIL import UnidentifiedImageError
from pilkit.processors import ResizeToFit
import requests
from rest_framework import status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
 
from .models import Alerta
from .serializers import AlertaSerializer
 
EXTENSIONES_IMAGEN = {
    ".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff", ".jfif"
}
ROLES_VALIDOS = {"AD", "AN"}
TIPOS_ARCHIVO = {"V", "T", "R"}
FASTAPI_BASE_URL = "http://127.0.0.1:8001/catalogos"  # [CAMBIO] Base de FastAPI centralizada
DESTINO_ARCHIVOS = Path(r"C:\imagenes SIA")  # [CAMBIO] Carpeta raíz
 
 
def _limpiar_segmento(valor: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]", "", str(valor or "").strip())
 
 
# [CAMBIO] Resuelve y valida C:\imagenes SIA\<no_aviso> sin permitir ../
def _resolver_carpeta_aviso(no_aviso: str) -> tuple[str, Path]:
    aviso_limpio = _limpiar_segmento(no_aviso)
    if not aviso_limpio:
        raise ValueError("El No. Aviso es obligatorio.")
 
    carpeta_raiz = DESTINO_ARCHIVOS.resolve()
    carpeta_aviso = (carpeta_raiz / aviso_limpio).resolve()
 
    if carpeta_raiz not in carpeta_aviso.parents:
        raise ValueError("Número de aviso inválido para ruta de destino.")
 
    return aviso_limpio, carpeta_aviso
 
 
def construir_nombre_archivo(
    rol: str,
    no_aviso: str,
    tipo: str,
    extension: str,
    fecha_str: str | None = None,
    hash_corto: str | None = None,
) -> str:
    rol_limpio = str(rol or "").strip().upper()
    if rol_limpio not in ROLES_VALIDOS:
        raise ValueError("El rol debe ser 'AD' o 'AN'.")
 
    aviso_limpio = _limpiar_segmento(no_aviso)
    if not aviso_limpio:
        raise ValueError("El No. Aviso es obligatorio.")
 
    tipo_limpio = str(tipo or "").strip().upper()
    if tipo_limpio not in TIPOS_ARCHIVO:
        raise ValueError("El tipo debe ser 'V', 'T' o 'R'.")
 
    fecha_final = fecha_str or timezone.localdate().strftime("%Y%m%d")
    token = (hash_corto or secrets.token_hex(4)).strip().upper()
 
    ext = (extension or "").strip().lower()
    if ext and not ext.startswith("."):
        ext = f".{ext}"
 
    return f"{rol_limpio}_{aviso_limpio}_AvisosF_{fecha_final}_{token}_{tipo_limpio}{ext}"
 
 
@api_view(["POST"])
@permission_classes([AllowAny])
def api_login(request):
    username = request.data.get("username")
    password = request.data.get("password")
    user = authenticate(username=username, password=password)
 
    if user is not None:
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            "token": token.key,
            "username": user.username,
            "message": "Login exitoso",
        })
    return Response({"error": "Credenciales inválidas"}, status=status.HTTP_400_BAD_REQUEST)  # [CAMBIO]
 
 
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def api_dashboard(request):
    user = request.user
    return Response({
        "message": f"Bienvenido al Dashboard, {user.username}!",
        "status": "success",
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
    })
 
 
class MiniaturaSpec(ImageSpec):
    processors = [ResizeToFit(500, 500)]
    format = "JPEG"
    options = {"quality": 95}
 
 
def es_posible_imagen(archivo) -> bool:
    content_type = (getattr(archivo, "content_type", "") or "").lower()
    ext = Path(archivo.name).suffix.lower()
    return content_type.startswith("image/") or ext in EXTENSIONES_IMAGEN
 
 
class AlertaViewSet(viewsets.ModelViewSet):
    FASTAPI_BASE_URL = "http://127.0.0.1:8002/catalogos"
    queryset = Alerta.objects.all().order_by('-fecha_creacion')
    serializer_class = AlertaSerializer

    # Método auxiliar para no repetir código de conexión a FastAPI
    def _llamar_fastapi(self, endpoint, method="GET", payload=None, timeout=30, params=None):
        url = f"{self.FASTAPI_BASE_URL}/{endpoint.lstrip('/')}"
        try:
            if method.upper() == "POST":
                fastapi_response = requests.post(url, json=payload, timeout=timeout)
            else:
                fastapi_response = requests.get(url, params=params, timeout=timeout)

            try:
                data = fastapi_response.json()
            except ValueError:
                data = {"detail": fastapi_response.text}

            return Response(data, status=fastapi_response.status_code)

        except requests.exceptions.RequestException as exc:
            return Response(
                {"error": "No se pudo comunicar con FastAPI", "detalle": str(exc)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

    def list(self, request):
        return self._llamar_fastapi("nvo_aviso_inicial")

    # @action(detail=False, methods=["get"], url_path="usuarios_area/(?P<id_area>[0-9]+)")
    # def usuarios_x_area(self, request, id_area=None):
    #     return self._llamar_fastapi(f"usuarios_area/{id_area}")

    @action(detail=False, methods=['get'], url_path=r'areas/(?P<id_direccion>[0-9]+)')
    def areas_x_direccion(self, request, id_direccion= None):
        # Llama al auxiliar apuntando a usuarios_x_area
        # endpoint = f"areas/{id_direccion}/"
        return self._llamar_fastapi("areas", params={"id_direccion": id_direccion}) #,params={"id_direccion": id_direccion})    

    @action(detail=False, methods=['get'], url_path=r'usuarios_area/(?P<id_area>[0-9]+)')
    def usuarios_x_area(self, request, id_area= None):
        # Llama al auxiliar apuntando a usuarios_x_area
        # endpoint = f"areas/{id_direccion}/"
         return self._llamar_fastapi(f"usuarios_area/{id_area}") #,params={"id_direccion": id_direccion})   

    def create(self, request):
        # Atiende POST /api/avisos/ y reenvía el JSON tal como llega desde React a FastAPI
        return self._llamar_fastapi("avisos", method="POST", payload=request.data)

    
    # @action(detail=False, methods=["post"], url_path="avisos")
    # def crear_aviso(self, request):
    #     # request.data ya trae el payload JSON enviado desde React
    #     return self._llamar_fastapi("avisos", method="POST", payload=request.data)
    
    # def _llamar_fastapi(self, endpoint):
    #     try:
    #         fastapi_response = requests.get(f"http://127.0.0.1:8002/catalogos/{endpoint}")
    #         return Response(fastapi_response.json())
    #     except requests.exceptions.RequestException:
    #         return Response({"error": "No se pudo comunicar con FastAPI"}, status=503)

    # def list(self, request):
    #     # Llama al auxiliar apuntando a Nvo_aviso
    #     return self._llamar_fastapi("nvo_aviso_inicial")

    # @action(detail=False, methods=['get'], url_path='usuarios_area/(?P<id_area>[0-9]+)')
    # def usuarios_x_area(self, request, id_area= None):
    #     # Llama al auxiliar apuntando a usuarios_x_area
    #     endpoint = f"avisos"
    #     return self._llamar_fastapi(endpoint)
    
    # @action(detail=False, methods=['get'], url_path='usuarios_area/(?P<id_area>[0-9]+)')
    # def usuarios_x_area(self, request, id_area= None):
    #     # Llama al auxiliar apuntando a usuarios_x_area
    #     endpoint = f"usuarios_area/{id_area}"
    #     return self._llamar_fastapi(endpoint)

    
    # @action(detail=False, methods=['get'], url_path='aduanas_x_tipo/(?P<id_tipo_aduana>[0-9]+)')
    # def aduanas_x_tipo(self, request, id_tipo_aduana= None):
    #     endpoint = f"aduanas_x_tipo/{id_tipo_aduana}"
    #     return self._llamar_fastapi(endpoint)

    # @action(detail=False, methods=['get'], url_path='alertas_aduana/(?P<clave_aduana_3>[0-9]+)')
    # def alertas_x_aduana(self, request, clave_aduana_3= None):
    #     endpoint = f"alertas_aduana/{clave_aduana_3}"
    #     return self._llamar_fastapi(endpoint)
    
    #¨###POST
    @action(detail=False, methods=['post'], url_path='subir_archivos')
    def subir_archivos(self,request):
        archivos = request.FILES.getlist('archivos')
        if not archivos:
            return Response(
                {"error": "No se recibieron archivos"},
                status=status.HTTP_400_BAD_REQUEST,
            )
 
        rol = request.data.get("rol", "")
        no_aviso = request.data.get("no_aviso", "")
 
        try:
            construir_nombre_archivo(rol=rol, no_aviso=no_aviso, tipo="V", extension=".tmp")
            aviso_limpio, carpeta_aviso = _resolver_carpeta_aviso(no_aviso)  # [CAMBIO] Subcarpeta por aviso
        except ValueError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
 
        thumbs_dir = carpeta_aviso / "thumbs"  # [CAMBIO]
        carpeta_aviso.mkdir(parents=True, exist_ok=True)  # [CAMBIO]
 
        fs = FileSystemStorage(location=str(carpeta_aviso))  # [CAMBIO]
        fs_thumbs = FileSystemStorage(location=str(thumbs_dir))  # [CAMBIO]
        guardados = []
        fecha_actual = timezone.localdate().strftime("%Y%m%d")
 
        for archivo in archivos:
            ext_original = Path(archivo.name).suffix.lower()
            hash_archivo = secrets.token_hex(4).upper()
 
            nombre_visualizacion = construir_nombre_archivo(
                rol=rol,
                no_aviso=aviso_limpio,
                tipo="V",
                extension=ext_original,
                fecha_str=fecha_actual,
                hash_corto=hash_archivo,
            )
            nombre_original = fs.save(nombre_visualizacion, archivo)
            miniatura_guardada = None
            nota_miniatura = None
 
            if es_posible_imagen(archivo):
                thumbs_dir.mkdir(parents=True, exist_ok=True)
                if hasattr(archivo, "seek"):  # [CAMBIO]
                    archivo.seek(0)
 
                try:
                    spec = MiniaturaSpec(source=archivo)
                    imagen_procesada = spec.generate()
                    contenido_thumb = imagen_procesada.read()
 
                    nombre_thumb_base = construir_nombre_archivo(
                        rol=rol,
                        no_aviso=aviso_limpio,
                        tipo="T",
                        extension=".jpg",
                        fecha_str=fecha_actual,
                        hash_corto=hash_archivo,
                    )
                    nombre_thumb = fs_thumbs.save(
                        nombre_thumb_base,
                        ContentFile(contenido_thumb),
                    )
                    miniatura_guardada = f"{aviso_limpio}/thumbs/{nombre_thumb}"  # [CAMBIO]
                except UnidentifiedImageError:
                    nota_miniatura = "No se pudo generar miniatura, archivo no reconocido como imagen valida"
                except Exception as exc:
                    nota_miniatura = f"Error al generar miniatura: {exc}"
 
            item = {
                "carpeta": aviso_limpio,  # [CAMBIO]
                "original": f"{aviso_limpio}/{nombre_original}",  # [CAMBIO]
                "miniatura": miniatura_guardada,
            }
            if nota_miniatura:
                item["nota_miniatura"] = nota_miniatura
            guardados.append(item)
 
        return Response(
            {
                "carpeta_raiz": str(DESTINO_ARCHIVOS.resolve()),  # [CAMBIO]
                "carpeta_aviso": str(carpeta_aviso),  # [CAMBIO]
                "guardados": guardados,
            },
            status=status.HTTP_201_CREATED,
        )
 
    # [CAMBIO] Nuevo endpoint: lista solo archivos y miniaturas del <no_aviso>
    @action(detail=False, methods=["get"], url_path=r"archivos/(?P<no_aviso>[^/]+)")
    def archivos_aviso(self, request, no_aviso=None):
        try:
            aviso_limpio, carpeta_aviso = _resolver_carpeta_aviso(no_aviso)
        except ValueError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
 
        if not carpeta_aviso.exists():
            return Response(
                {"no_aviso": aviso_limpio, "total": 0, "archivos": []},
                status=status.HTTP_200_OK,
            )
 
        thumbs_dir = (carpeta_aviso / "thumbs").resolve()
        thumbs_por_hash = {}
        if thumbs_dir.exists():
            for thumb in thumbs_dir.iterdir():
                if thumb.is_file():
                    partes = thumb.stem.split("_")
                    if len(partes) >= 2:
                        clave = partes[-2].upper()
                        thumbs_por_hash[clave] = f"{aviso_limpio}/thumbs/{thumb.name}"
 
        archivos = []
        for entry in sorted(carpeta_aviso.iterdir(), key=lambda p: p.name.lower()):
            if not entry.is_file():
                continue
 
            partes = entry.stem.split("_")
            clave_hash = partes[-2].upper() if len(partes) >= 2 else None
            es_imagen = entry.suffix.lower() in EXTENSIONES_IMAGEN
 
            archivos.append({
                "nombre": entry.name,
                "tipo": "imagen" if es_imagen else "documento",
                "extension": entry.suffix.lower(),
                "tamano_bytes": entry.stat().st_size,
                "ruta_relativa": f"{aviso_limpio}/{entry.name}",
                "miniatura": thumbs_por_hash.get(clave_hash) if es_imagen else None,
            })
 
        return Response({
            "no_aviso": aviso_limpio,
            "total": len(archivos),
            "archivos": archivos,
        })
 
    # [CAMBIO] Nuevo endpoint: descarga/muestra un archivo o su miniatura dentro del <no_aviso>
    @action(
        detail=False,
        methods=["get"],
        url_path=r"archivos/(?P<no_aviso>[^/]+)/(?P<nombre_archivo>[^/]+)",
    )
    def descargar_archivo_aviso(self, request, no_aviso=None, nombre_archivo=None):
        try:
            _, carpeta_aviso = _resolver_carpeta_aviso(no_aviso)
        except ValueError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
 
        es_thumb = request.query_params.get("thumb") in {"1", "true", "True"}
        base_dir = (carpeta_aviso / "thumbs") if es_thumb else carpeta_aviso
 
        nombre_seguro = Path(nombre_archivo).name
        archivo_objetivo = (base_dir / nombre_seguro).resolve()
 
        if base_dir.resolve() not in archivo_objetivo.parents or not archivo_objetivo.is_file():
            raise Http404("Archivo no encontrado para este aviso.")
 
        return FileResponse(
            open(archivo_objetivo, "rb"),
            as_attachment=False,
            filename=archivo_objetivo.name,
        )