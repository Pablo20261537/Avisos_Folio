import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CustomCombo from "./Combos";

export const NuevoAviso = () => {
  const [open, setOpen] = useState(false);

  // 1. Dirección
  const [direccionList, setDireccionList] = useState([]);
  const [direccion, setDireccion] = useState(null);

  // 2. Área
  const [areaList, setAreaList] = useState([]);
  const [area, setArea] = useState(null);

  // 3. Usuario
  const [usuarioList, setUsuarioList] = useState([]);
  const [usuario, setUsuario] = useState(null);

  // 4. Dependencia
  const [dependenciaList, setDependenciaList] = useState([]);
  const [dependencia, setDependencia] = useState(null);

  // 5. Tipo de Alerta
  const [tipoAlertaList, setTipoAlertaList] = useState([]);
  const [tipoAlerta, setTipoAlerta] = useState(null);

  // 6. Tipo de riesgo
  const [tipoRiesgoList, setTipoRiesgoList] = useState([]);
  const [tipoRiesgo, setTipoRiesgo] = useState(null);

  // 7. Aduana
  const [aduanaList, setAduanaList] = useState([]);
  const [aduana, setAduana] = useState(null);

  useEffect(() => {
    fetch("http://localhost:8000/api/avisos/")
      .then((res) => res.json())
      .then((dataR) => {
        console.log("Hi-->", dataR);
        setDireccionList(Array.isArray(dataR.direcciones) ? dataR.direcciones : []);
        setAreaList(Array.isArray(dataR.areas) ? dataR.areas : []);
        setDependenciaList(Array.isArray(dataR.dependencias) ? dataR.dependencias : []);
        setTipoAlertaList(Array.isArray(dataR.tipos_alerta) ? dataR.tipos_alerta : []);
        setTipoRiesgoList(Array.isArray(dataR.tipos_riesgo) ? dataR.tipos_riesgo : []);
        setAduanaList(Array.isArray(dataR.aduanas) ? dataR.aduanas : []);
      });
  }, []);

  const resetForm = () => {
    setDireccion(null);
    setArea(null);
    setUsuario(null);
    setUsuarioList([]);

    setDependencia(null);
    setTipoAlerta(null);
    setTipoRiesgo(null);
    setAduana(null);
  };

  const handleResetAndClose = () => {
    resetForm();
    setOpen(false);
  };

  // Bloquea cierre por clic fuera o Escape; permite cierre desde la X
  const handleOpenChange = (nextOpen, eventDetails) => {
    if (!nextOpen) {
      const reason = eventDetails?.reason;
      if (reason === "outside-press" || reason === "escape-key") {
        return;
      }
      resetForm();
    }
    setOpen(nextOpen);
  };

  const handleDireccionChange = (valorSeleccionado) => {
    setDireccion(valorSeleccionado);
  };

  const handleAreaChange = (valorSeleccionado) => {
    setArea(valorSeleccionado);
    setUsuario(null);
    if (!valorSeleccionado) {
      setUsuarioList([]);
      return;
    }
    fetch(`http://localhost:8000/api/avisos/usuarios_area/${valorSeleccionado}/`)
      .then((res) => res.json())
      .then((dataU) => {
        console.log("usuarios --> ", dataU);
        setUsuarioList(Array.isArray(dataU) ? dataU : []);
      });
  };

  const handleUsuarioChange = (valorSeleccionado) => {
    setUsuario(valorSeleccionado);
  };

  const handleDependenciaChange = (valorSeleccionado) => {
    setDependencia(valorSeleccionado);
  };

  const handleTipoAlertaChange = (valorSeleccionado) => {
    setTipoAlerta(valorSeleccionado);
  };

  const handleTipoRiesgoChange = (valorSeleccionado) => {
    setTipoRiesgo(valorSeleccionado);
  };

  const handleAduanaChange = (valorSeleccionado) => {
    setAduana(valorSeleccionado);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      direccion,
      area,
      usuario,
      dependencia,
      tipoAlerta,
      tipoRiesgo,
      aduana,
    };
    console.log("Payload a enviar -->", payload);
    // Aquí envías payload al backend...
    handleResetAndClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button className="bg-[#691C32] text-white px-4 py-2.5 rounded-xl font-medium hover:bg-[#521527] transition shadow-xs flex items-center gap-2 cursor-pointer text-xs">
            NUEVO AVISO
          </Button>
        }
      />

      <DialogContent
        className="sm:max-w-2xl"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="pt-3">
              <Badge className="bg-gray-400 text-white text-xl py-4">
                Nuevo Aviso Folio
              </Badge>
            </DialogTitle>
          </DialogHeader>

          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4">
              {/* 1. Dirección */}
              <CustomCombo
                data={direccionList}
                placeholder="Selecciona la dirección"
                value={direccion}
                onValueChange={handleDireccionChange}
                itemValueKey="id_direccion"
                itemLabelKey="nombre"
                msgTooltip="Selecciona la dirección"
              />

              {/* 2. Área */}
              <CustomCombo
                data={areaList}
                placeholder="Selecciona el área"
                value={area}
                onValueChange={handleAreaChange}
                itemValueKey="id_area"
                itemLabelKey="nombre"
                msgTooltip="Selecciona el área"
              />

              {/* 3. Usuario */}
              <CustomCombo
                data={usuarioList}
                placeholder="Selecciona el usuario"
                disabled={!area}
                value={usuario}
                onValueChange={handleUsuarioChange}
                itemValueKey="id_usuario"
                itemLabelKey="nombre_completo"
                msgTooltip="Selecciona el usuario"
              />

              {/* 4. Dependencia */}
              <CustomCombo
                data={dependenciaList}
                placeholder="Selecciona la dependencia"
                value={dependencia}
                onValueChange={handleDependenciaChange}
                itemValueKey="id_dependencia"
                itemLabelKey="nombre"
                msgTooltip="Selecciona la dependencia"
              />

              {/* 5. Tipo de Alerta */}
              <CustomCombo
                data={tipoAlertaList}
                placeholder="Selecciona el tipo de alerta"
                value={tipoAlerta}
                onValueChange={handleTipoAlertaChange}
                itemValueKey="id_tipo_alerta"
                itemLabelKey="tipo_alerta"
                msgTooltip="Selecciona el tipo de alerta"
              />

              {/* 6. Tipo de riesgo */}
              <CustomCombo
                data={tipoRiesgoList}
                placeholder="Selecciona el tipo de riesgo"
                value={tipoRiesgo}
                onValueChange={handleTipoRiesgoChange}
                itemValueKey="id_tipo_riesgo"
                itemLabelKey="tipo_riesgo"
                msgTooltip="Selecciona el tipo de riesgo"
              />

              {/* 7. Aduana */}
              <CustomCombo
                data={aduanaList}
                placeholder="Selecciona la aduana"
                value={aduana}
                onValueChange={handleAduanaChange}
                itemValueKey="clave_aduana_3"
                itemLabelKey="nombre_corto"
                msgTooltip="Selecciona la aduana"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              onClick={handleResetAndClose}
              className="bg-red-500"
            >
              Cancel
            </Button>

            <Button type="submit" className="bg-green-600">
              Enviar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default NuevoAviso;
