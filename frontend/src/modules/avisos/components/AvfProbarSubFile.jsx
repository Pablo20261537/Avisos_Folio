import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import FileDropZone from "./AvfFileDropZone";

import {
  TransformWrapper,
  TransformComponent,
  useControls,
} from "react-zoom-pan-pinch";
import { RotateCw, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

const API_URL = "http://localhost:8000/api/avisos/subir_archivos/";

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : null;
}

function ControlesVisor({ onRotate }) {
  const { zoomIn, zoomOut, resetTransform } = useControls();

  const handleReset = () => {
    onRotate(0);
    resetTransform();
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mb-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => zoomIn()}
      >
        <ZoomIn className="w-4 h-4 mr-1" /> Zoom +
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => zoomOut()}
      >
        <ZoomOut className="w-4 h-4 mr-1" /> Zoom -
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onRotate((r) => (r + 90) % 360)}
      >
        <RotateCw className="w-4 h-4 mr-1" /> Girar 90°
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={handleReset}>
        <RotateCcw className="w-4 h-4 mr-1" /> Reset
      </Button>
    </div>
  );
}

export const ProbarSubFile = ({
  open: openExterno,
  onOpenChange: onOpenChangeExterno,
}) => {
  const [openInterno, setOpenInterno] = useState(false);
  const [archivos, setArchivos] = useState([]);
  const [subiendo, setSubiendo] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  const [rotate, setRotate] = useState(0);

  const esControlado = openExterno !== undefined;
  const open = esControlado ? openExterno : openInterno;
  const onOpenChange = esControlado ? onOpenChangeExterno : setOpenInterno;
  const [visorAbierto, setVisorAbierto] = useState(false);

  const girarDerecha = () => {
    setRotate((prev) => (prev + 90) % 360);
  };

  const handleVisorChange = (nextOpen) => {
    if (!nextOpen) setRotate(0);
    setVisorAbierto(nextOpen);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje(null);

    if (archivos.length === 0) {
      setMensaje({
        tipo: "error",
        texto: "Selecciona o arrastra al menos un archivo",
      });
      return;
    }

    const formData = new FormData();
    formData.append("carpeta", "pruebas_avisos"); //Carpeta logica de prueba
    formData.append("rol", "AN"); // <--- Agrego esto para pruebas
    formData.append("no_aviso", "5"); // <--Agregas el número/ folio de aviso para la prueba 
    archivos.forEach((file) => {
      formData.append("archivos", file);
    });

    setSubiendo(true);
    try {
      // const csrftoken = getCookie("csrftoken");
      const res = await fetch(API_URL, {
        method: "POST",
        // credentials:"include",
        // headers: csrftoken ? { "X-CSRFToken": csrftoken } : {},
        body: formData, // No pongas Content-Type manual; fetch arma el boundary del FormData
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Error HTTP ${res.status}`);
      }

      setMensaje({
        tipo: "ok",
        texto: `Subidos ${data.guardados?.length ?? archivos.length} archivo(s) correctamente.`,
      });
      setArchivos([]);
    } catch (err) {
      setMensaje({ tipo: "error", texto: err.message });
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        {!esControlado && (
          <DialogTrigger
            render={
              <Button className="bg-[#691C32] text-white px-4 py-2.5 rounded-xl font-medium hover:bg-[#521527] transition shadow-xs flex items-center gap-2 cursor-pointer text-xs">
                NUEVO AVISO (PRUEBA)
              </Button>
            }
          />
        )}

        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="pt-2">
              <Badge className="bg-gray-500 text-white text-base py-2 px-3">
                Prueba subida de archivos
              </Badge>
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FileDropZone onFilesChange={setArchivos} />

            {/* <div className="border rounded-md p-2 bg-muted/30">
            <TransformWrapper initialScale={1} minScale={0.5} maxScale={6}>
              <ControlesVisor onRotate={setRotate} />
              <div className="h-60 w-full overflow-hidden rounded border bg-black/5">
                <TransformComponent
                  wrapperStyle={{ width: "100%", height: "100%" }}
                  contentStyle={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <img
                    src="/Perro_hipster_thumb.jpg"
                    alt="Vista previa"
                    style={{ transform: `rotate(${rotate}deg)` }}
                    className="max-h-52 max-w-full object-contain transition-transform duration-150 select-none"
                  />
                </TransformComponent>
              </div>
            </TransformWrapper>
          </div> */}

            {/* Imagen normal: al hacer clic abre el modal con el visor completo */}
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">
                Haz clic en la imagen para abrir el visor
              </p>
              <img
                src="/Gemini_Generated_Image_jo2yp5jo2yp5jo2y_thumb.jpg"
                alt="Vista previa"
                onClick={() => setVisorAbierto(true)}
                className="max-h-48 rounded-md object-contain border cursor-zoom-in hover:opacity-90 transition"
              />
            </div>


            {mensaje && (
              <p
                className={`text-sm ${
                  mensaje.tipo === "ok" ? "text-green-600" : "text-red-600"
                }`}
              >
                {mensaje.texto}
              </p>
            )}

            <DialogFooter>
              <DialogClose
                render={
                  <Button type="button" className="bg-red-500">
                    Cancel
                  </Button>
                }
              />
              <Button
                type="submit"
                disabled={subiendo}
                className="bg-green-600"
              >
                {subiendo ? "Subiendo..." : "Enviar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal secundario con todo el div del TransformWrapper */}
      <Dialog open={visorAbierto} onOpenChange={handleVisorChange}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Explorar imagen</DialogTitle>
          </DialogHeader>

          <div className="border rounded-md p-2 bg-muted/30">
            <TransformWrapper initialScale={1} minScale={0.5} maxScale={6}>
              <ControlesVisor onRotate={setRotate} />
              <div className="h-96 w-full overflow-hidden rounded border bg-black/5">
                <TransformComponent
                  wrapperStyle={{ width: "100%", height: "100%" }}
                  contentStyle={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >

                  {/* <img
                    src="/Alerta_92849_20261207_20MR6m4nyT8Ljwb3.PNG"
                    alt="Vista ampliada"
                    style={{ transform: `rotate(${rotate}deg)` }}
                    className="max-h-80 max-w-full object-contain transition-transform duration-150 select-none"
                  /> */}

                     <img
                    src="/Gemini_Generated_Image_jo2yp5jo2yp5jo2y_thumb.jpg"
                    alt="Vista ampliada"
                    style={{ transform: `rotate(${rotate}deg)` }}
                    className="max-h-80 max-w-full object-contain transition-transform duration-150 select-none"
                  />

                </TransformComponent>
              </div>
            </TransformWrapper>
          </div>

          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="secondary">
                  Cerrar visor
                </Button>
              }
            />
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
export default ProbarSubFile;
