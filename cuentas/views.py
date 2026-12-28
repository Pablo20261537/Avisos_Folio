from rest_framework.decorators import api_view, permission_classes,action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from rest_framework.authtoken.models import Token
import requests
from pathlib import Path
from django.core.files.storage import FileSystemStorage
from rest_framework import status, viewsets
#from inertia import render

EXTENSIONES_IMAGEN = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp", ".tif", ".tiff",".jfif"}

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

from rest_framework import viewsets
from .models import Alerta
from .serializers import AlertaSerializer
from imagekit import ImageSpec
from pilkit.processors import ResizeToFit
from django.core.files.base import ContentFile
from PIL import UnidentifiedImageError


class MiniaturaSpec(ImageSpec):
    processors = [ResizeToFit(500,500)]
    format ="JPEG"
    options = {"quality": 95}

def es_posible_imagen(archivo) ->bool:
    content_type = (getattr(archivo,"content_type", "") or "").lower()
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

        destino = Path(r"C:\Users\PabloEduardoGarridoO\OneDrive - Agencia Nacional de Aduanas de México\Documentos\Pruebas img avisos")
        destino.mkdir(parents=True, exist_ok=True)
        thumbs_dir = destino / "thumbs"

        fs= FileSystemStorage(location=str(destino))
        fs_thumbs = FileSystemStorage(location=str(thumbs_dir))
        # guardados = [fs.save(archivo.name,archivo) for archivo in archivos]
        guardados = []

        for archivo in archivos:
            nombre_original = fs.save(archivo.name,archivo)
            miniatura_guardada = None
            nota_miniatura = None

            if es_posible_imagen(archivo):
                thumbs_dir.mkdir(parents=True,exist_ok=True)
                archivo.seek(0)

                try:
                    spec = MiniaturaSpec(source=archivo)
                    imagen_procesada = spec.generate()
                    contenido_thumb = imagen_procesada.read()

                    nombre_base = Path(nombre_original).stem
                    nombre_thumb = fs_thumbs.save(
                        f"{nombre_base}_thumb.jpg",
                        ContentFile(contenido_thumb))

                    miniatura_guardada = f"thumbs/{nombre_thumb}"

                except UnidentifiedImageError:
                    nota_miniatura = "No se pudo generar miniatura, archivo no reconocido como imagen valida"
                except Exception as exc:
                    nota_miniatura= f"Error al generar miniatura: {exc}"

                item= {
                    "original": nombre_original,
                    "miniatura" : miniatura_guardada,
                }

                if nota_miniatura:
                    item["nota_miniatura"] = nota_miniatura

                guardados.append(item)

        return Response(
            {"guardados": guardados},
            status=status.HTTP_201_CREATED,
        )

# class AlertaViewSet(viewsets.ModelViewSet):
#     queryset = Alerta.objects.all().order_by('-fecha_creacion')
#     serializer_class = AlertaSerializer
#     # permission_classes = [IsAuthenticated]


#     def list(self, request):
#         # Paso 6 del usuario: Django le pide los datos a FastAPI
#         try:
#             # Asumiendo que FastAPI corre en el puerto 8000 y Django en el 8001 (o viceversa)
#             fastapi_response = requests.get("http://127.0.0.1:8001/catalogos/Nvo_aviso")
#             datos_de_fastapi = fastapi_response.jsson()
#         except requests.exceptions.RequestException:
#             return Response({"error": "No se pudo comunicar con FastAPI"}, status=503)

#         # Paso 3: Django le regresa los datos a React
#         return Response(datos_de_fastapi)

