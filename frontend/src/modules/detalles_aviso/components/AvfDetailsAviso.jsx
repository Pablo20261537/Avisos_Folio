import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BellPlus,
  UsersRoundCollaboration,
  X,
  Pencil,
  Check,
} from "lucide-react";
import NuevoAviso from "@/modules/avisos/components/AvfNuevoAviso";
import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import TextEditor from "@/components/TextEditor";
import machote from ".//Machote.json";
import FileDropZone from "@/modules/avisos/components/AvfFileDropZone";
import CustomCombo from "@/modules/avisos/components/AvfCombos";
import { Label } from "@/components/ui/label";

export const DetailsAviso = ({ avisoId,avisoInicial }) => {
  const d = localStorage.getItem("perfil_usuario");
  const perfil = d ? JSON.parse(d) : null;
  const apro = perfil?.edo_aprobacion;

  const [asunto, setAsunto] = useState(null);
  const { dependencia, setDependencia } = useState(null);
  const [areaS, setAreaS] = useState(null); 

  const [justificacion,setJustificacion] = useState(machote.contenidoHtml || "");


  const rol = perfil?.perfil;
  // console.log(perfil?.perfil);
  // console.log(rol);fff

  const printJustificacion = () => {
    console.log("Justificacion ", justificacion);
  }


 //Perfil    1-CPED/Analistas     2->Aduanas
//Aprobacion ---    1->Insertado    2-->Aprobado    3-->Cancelado   4-->Reabierto


  const perfilAduana = 1;
  const [openModalAviso, setOpenModalAviso] = useState(false);

  const areasOpList = [
    { id: 1, area: "Importacion" },
    { id: 2, area: "Exportacion" },
  ];

  const machotesList = [
    { id: 1, macho: "Maritimo" },
    { id: 2, macho: "General" },
  ];
  const [areasOp, setAreasOp] = useState(null);
  const [machoteL, setMachote] = useState(null);

  const handleAreaOpChange = (valorSeleccionado) => {
    // console.log("Lo que seleccionó el usuario:", valorSeleccionado);
    setAreasOp(valorSeleccionado);
  };

  const handleMachoteChange = (valorSeleccionado) => {
    // console.log("Lo que seleccionó el usuario:", valorSeleccionado);
    setMachote(valorSeleccionado);
  };

  const [registroSeleccionado, setRegistroSeleccionado] = useState({
    no_aviso: "3232",
    asunto: "TAEBAEK- SOLICITUD DE INSPECCION DE BUQUE TANQUE",
    dependencia_nombre: "CENTRO DE PROCESAMIENTO ELECTRÓNICO DE DATOS",
    area_nombre: "CABINA",
    usuario_nombre: "UCIEL GUILLÉN HERNÁNDEZ",
    fecha_emision: "06/11/2026 01:19",
    estatus: "Abierto",
  });

  return (
    <div className="flex flex-col gap-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>No.Aviso</TableHead>
            <TableHead>Asunto</TableHead>
            {perfilAduana == 1 && (
              <>
                <TableHead>Dependencia</TableHead>
                <TableHead>Área Solicitante</TableHead>
                <TableHead>Usuario solicitante</TableHead>
              </>
            )}

            <TableHead>Fecha emisión</TableHead>
            <TableHead>Estatus</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>{avisoId}</TableCell>
            <TableCell>{avisoInicial?.asunto || '-'}</TableCell>
            {perfilAduana == 1 && (
              <>
                <TableCell>{avisoInicial?.dependencia || '—'}</TableCell>
                <TableCell>{avisoInicial?.area_solicitante || '—'}</TableCell>
                <TableCell>{avisoInicial?.usuario_solicitante|| '—'}</TableCell>
              </>
            )}

            <TableCell>{avisoInicial?.fec_alta || '—'}</TableCell>
            <TableCell>
              <Badge className="bg-emerald-800">Abierto </Badge>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      {/* Fila 4: Una Card que contiene 2 elementos */}

      <Card>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg flex items-center gap-8 sm:col-span-3 h-5 md:col-start-4 md:col-span-1 justify-end ">
              <div className="p-4 rounded-lg flex justify-end ">
                <Button
                  className="bg-green-600 text-base"
                  onClick={() => setOpenModalAviso(true)}
                >
                  <Pencil
                    data-icon="inline-start"
                    className="text-red stroke-[2.5] w-8 h-10"
                  />{" "}
                  Editar
                </Button>
              </div>
              <NuevoAviso
                open={openModalAviso}
                onOpenChange={setOpenModalAviso}
                registroEditar={registroSeleccionado}
              />

              {/* <span className="text-black font-bold">
                Detalle de incidencia
              </span> */}
            </div>
          </div>
        </CardContent>
      </Card>

      {apro == 1 &&
        (rol == "Maritimo" ? (
          <div>
            <p className="text-xl font-bold">Campos adicionales para {rol}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-5">
              <div className="flex items-center gap-3">
                <Label
                  htmlFor="contenedores"
                  className="shrink-0 text-base font-bold"
                >
                  Contenedores
                </Label>
                <Input id="contenedores" className="w-full" />
              </div>
            </div>
            {/* 
            <TextEditor />
            <FileDropZone /> */}
          </div>
        ) : (
          rol == "RNI" && (
            <div>
              <p className="text-xl font-bold">Campos adicionales para {rol}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                <CustomCombo
                  data={Array.isArray(areasOpList) ? areasOpList : []}
                  placeholder={"Selecciona el area operativa"}
                  value={areasOp}
                  onValueChange={(itemsSeleccionado) => {
                    handleAreaOpChange(itemsSeleccionado);
                  }}
                  itemValueKey="id"
                  itemLabelKey="area"
                />

                <CustomCombo
                  data={Array.isArray(areasOpList) ? areasOpList : []}
                  placeholder={"Selecciona el punto tactico"}
                  value={areasOp}
                  onValueChange={(itemsSeleccionado) => {
                    handleAreaOpChange(itemsSeleccionado);
                  }}
                  itemValueKey="id"
                  itemLabelKey="area"
                />

                <CustomCombo
                  data={Array.isArray(areasOpList) ? areasOpList : []}
                  placeholder={"Selecciona el personal en sitio"}
                  value={areasOp}
                  onValueChange={(itemsSeleccionado) => {
                    handleAreaOpChange(itemsSeleccionado);
                  }}
                  itemValueKey="id"
                  itemLabelKey="area"
                />

                <CustomCombo
                  data={Array.isArray(areasOpList) ? areasOpList : []}
                  placeholder={"Selecciona el subriesgo"}
                  value={areasOp}
                  onValueChange={(itemsSeleccionado) => {
                    handleAreaOpChange(itemsSeleccionado);
                  }}
                  itemValueKey="id"
                  itemLabelKey="area"
                />
              </div>

            </div>
          )
        ))}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        <div className="col-start-1 sm:col-start-3">
          <CustomCombo
            data={Array.isArray(machotesList) ? machotesList : []}
            placeholder={"Selecciona el Machote"}
            value={machoteL}
            onValueChange={(itemsSeleccionado) => {
              handleMachoteChange(itemsSeleccionado);
            }}
            itemValueKey="id"
            itemLabelKey="macho"
          />
        </div>
      </div>

      <TextEditor value={machote.contenidoHtml} onChange={(justificacion) => setJustificacion(justificacion)}/>

      <Button onClick={printJustificacion}>Print Justificacion</Button>

      <FileDropZone />
    </div>
  );
};

export default DetailsAviso;
