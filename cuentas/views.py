from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from rest_framework.authtoken.models import Token
import requests
import re
import secrets
from pathlib import Path
from django.core.files.storage import FileSystemStorage
from django.utils import timezone
from rest_framework import status, viewsets
#from inertia import render

EXTENSIONES_IMAGEN = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff", ".jfif"}
EXTENSIONES_REPORTE = {".pdf", ".xls", ".xlsx", ".csv", ".doc", ".docx", ".ppt", ".pptx", ".txt"}
ROLES_VALIDOS = {"AD", "AN"}
TIPOS_ARCHIVO = {"V", "T", "R"}


def _limpiar_segmento(valor: str) -> str:
    return re.sub(r"[^A-Za-z0-9_-]", "", str(valor or "").strip())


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


def resolver_tipo_principal(archivo, tipo_solicitado: str = "") -> str:
    tipo_limpio = str(tipo_solicitado or "").strip().upper()
    if tipo_limpio in {"V", "R"}:
        return tipo_limpio

    content_type = (getattr(archivo, "content_type", "") or "").lower()
    ext = Path(archivo.name).suffix.lower()

    if content_type.startswith("image/") or ext in EXTENSIONES_IMAGEN:
        return "V"
    if ext in EXTENSIONES_REPORTE or content_type in {
        "application/pdf",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/csv",
    }:
        return "R"
    return "V"


@api_view(['POST'])
@permission_classes([AllowAny])
def api_login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    user = authenticate(username=username, password=password)

    if user is not None:
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'username': user.username,
            'message': 'Login exitoso'
        })
    return Response({'error': 'Credenciales inválidas'}, status=400)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_dashboard(request):
    user = request.user
    return Response({
        'message': f'Bienvenido al Dashboard, {request.user.username}!',
        'status': 'success',
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
    })


from .models import Alerta
from .serializers import AlertaSerializer
from imagekit import ImageSpec
from pilkit.processors import ResizeToFit
from django.core.files.base import ContentFile
from PIL import UnidentifiedImageError


class MiniaturaSpec(ImageSpec):
    processors = [ResizeToFit(500, 500)]
    format = "JPEG"
    options = {"quality": 95}


def es_posible_imagen(archivo) -> bool:
    content_type = (getattr(archivo, "content_type", "") or "").lower()
    ext = Path(archivo.name).suffix.lower()
    return content_type.startswith("image/") or ext in EXTENSIONES_IMAGEN


class AlertaViewSet(viewsets.ModelViewSet):
    queryset = Alerta.objects.all().order_by('-fecha_creacion')
    serializer_class = AlertaSerializer

    def _llamar_fastapi(self, endpoint):
        try:
            fastapi_response = requests.get(f"http://127.0.0.1:8001/catalogos/{endpoint}")
            return Response(fastapi_response.json())
        except requests.exceptions.RequestException:
            return Response({"error": "No se pudo comunicar con FastAPI"}, status=503)

    def list(self, request):
        return self._llamar_fastapi("Nvo_aviso")

    @action(detail=False, methods=['get'], url_path='usuarios_area/(?P<id_area>[0-9]+)')
    def usuarios_x_area(self, request, id_area=None):
        endpoint = f"usuarios_area/{id_area}"
        return self._llamar_fastapi(endpoint)

    @action(detail=False, methods=['get'], url_path='aduanas_x_tipo/(?P<id_tipo_aduana>[0-9]+)')
    def aduanas_x_tipo(self, request, id_tipo_aduana=None):
        endpoint = f"aduanas_x_tipo/{id_tipo_aduana}"
        return self._llamar_fastapi(endpoint)

    @action(detail=False, methods=['get'], url_path='alertas_aduana/(?P<clave_aduana_3>[0-9]+)')
    def alertas_x_aduana(self, request, clave_aduana_3=None):
        endpoint = f"alertas_aduana/{clave_aduana_3}"
        return self._llamar_fastapi(endpoint)

    # POST
    @action(detail=False, methods=['post'], url_path='subir_archivos')
    def subir_archivos(self, request):
        archivos = request.FILES.getlist('archivos')
        if not archivos:
            return Response(
                {"error": "No se recibieron archivos"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        rol = request.data.get("rol", "")
        no_aviso = request.data.get("no_aviso", "")
        tipo_request = request.data.get("tipo", "")

        try:
            construir_nombre_archivo(
                rol=rol,
                no_aviso=no_aviso,
                tipo="V",
                extension=".tmp",
            )
        except ValueError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        destino = Path(r"C:\imagenes SIA")
        destino.mkdir(parents=True, exist_ok=True)
        thumbs_dir = destino / "thumbs"

        fs = FileSystemStorage(location=str(destino))
        fs_thumbs = FileSystemStorage(location=str(thumbs_dir))
        guardados = []
        fecha_actual = timezone.localdate().strftime("%Y%m%d")

        for archivo in archivos:
            ext_original = Path(archivo.name).suffix.lower()
            hash_archivo = secrets.token_hex(4).upper()
            tipo_principal = resolver_tipo_principal(archivo, tipo_request)

            nombre_archivo = construir_nombre_archivo(
                rol=rol,
                no_aviso=no_aviso,
                tipo=tipo_principal,
                extension=ext_original,
                fecha_str=fecha_actual,
                hash_corto=hash_archivo,
            )
            nombre_original = fs.save(nombre_archivo, archivo)
            miniatura_guardada = None
            nota_miniatura = None

            if tipo_principal == "V" and es_posible_imagen(archivo):
                thumbs_dir.mkdir(parents=True, exist_ok=True)
                archivo.seek(0)

                try:
                    spec = MiniaturaSpec(source=archivo)
                    imagen_procesada = spec.generate()
                    contenido_thumb = imagen_procesada.read()

                    nombre_thumb_base = construir_nombre_archivo(
                        rol=rol,
                        no_aviso=no_aviso,
                        tipo="T",
                        extension=".jpg",
                        fecha_str=fecha_actual,
                        hash_corto=hash_archivo,
                    )
                    nombre_thumb = fs_thumbs.save(
                        nombre_thumb_base,
                        ContentFile(contenido_thumb),
                    )

                    miniatura_guardada = f"thumbs/{nombre_thumb}"

                except UnidentifiedImageError:
                    nota_miniatura = "No se pudo generar miniatura, archivo no reconocido como imagen valida"
                except Exception as exc:
                    nota_miniatura = f"Error al generar miniatura: {exc}"

            item = {
                "tipo": tipo_principal,
                "original": nombre_original,
                "miniatura": miniatura_guardada,
            }

            if nota_miniatura:
                item["nota_miniatura"] = nota_miniatura

            guardados.append(item)

        return Response(
            {"guardados": guardados},
            status=status.HTTP_201_CREATED,
        )