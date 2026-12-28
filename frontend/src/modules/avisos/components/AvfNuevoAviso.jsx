import React, { useState, useEffect, useCallback } from "react";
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
import CustomCombo from "./AvfCombos";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
function resolverValorCombo(
  lista,
  idValor,
  textoValor,
  idKey,
  labelKey = "nombre",
) {
  if (!Array.isArray(lista) || lista.length === 0) return null;

  if (idValor !== undefined && idValor !== null && idValor !== "") {
    const porId = lista.find((item) => String(item[idKey]) === String(idValor));
    if (porId) return porId[idKey];
  }

  if (textoValor) {
    const limpio = String(textoValor).trim().toLowerCase();
    const porTexto = lista.find(
      (item) =>
        String(item[labelKey] ?? "")
          .trim()
          .toLowerCase() === limpio,
    );
    if (porTexto) return porTexto[idKey];
  }

  return null;
}

export const AvfNuevoAviso = ({
  open: openExterno,
  onOpenChange: onOpenChangeExterno,
  registroEditar = null,
  onSelectedAviso,
}) => {
  const [openInterno, setOpenInterno] = useState(false);

  const esControlado = openExterno !== undefined;
  const open = esControlado ? openExterno : openInterno;
  const setOpen = esControlado ? onOpenChangeExterno : setOpenInterno;

  const [asunto, setAsunto] = useState("");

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

        setDireccionList(
          Array.isArray(dataR.direcciones) ? dataR.direcciones : [],
        );
        setAreaList(Array.isArray(dataR.areas) ? dataR.areas : []);
        setDependenciaList(
          Array.isArray(dataR.dependencias) ? dataR.dependencias : [],
        );
        setTipoAlertaList(
          Array.isArray(dataR.tipo_alerta) ? dataR.tipo_alerta : [],
        );
        setTipoRiesgoList(
          Array.isArray(dataR.tipo_riesgo) ? dataR.tipo_riesgo : [],
        );
        setAduanaList(Array.isArray(dataR.aduanas) ? dataR.aduanas : []);
        setUsuarioList(Array.isArray(dataR.usuarios) ? dataR.usuarios : []);
      })
      .catch((err) =>
        console.error("Error cargando catálogos de avisos:", err),
      );
  }, []);


  const resetForm = useCallback(() => {
    setDireccion(null);
    setArea(null);
    setUsuario(null);
    // setUsuarioList(null);

    setDependencia(null);
    setTipoAlerta(null);
    setTipoRiesgo(null);
    setAduana(null);
  }, []);

  useEffect(() => {
    if (!open) return;

    // if (!registroEditar) {
    //   resetForm();
    //   return;
    // }

    let cancelado = false;

    const precargarEdicion = async () => {
      const dirVal = resolverValorCombo(
        direccionList,
        registroEditar.id_direccion,
        registroEditar.direccion_nombre,
        "id_direccion",
        "nombre",
      );
      if (!cancelado) setDireccion(dirVal);

      const depVal = resolverValorCombo(
        dependenciaList,
        registroEditar.id_dependencia,
        registroEditar.dependencia_nombre,
        "id_dependencia",
        "nombre",
      );
      if (!cancelado) setDependencia(depVal);

      const alertaVal = resolverValorCombo(
        tipoAlertaList,
        registroEditar.id_tipo_alerta ?? registroEditar.id_alerta,
        registroEditar.alerta_nombre,
        "id_tipo_alerta",
        "tipo_alerta",
      );
      if (!cancelado) setTipoAlerta(alertaVal);

      const riesgoVal = resolverValorCombo(
        tipoRiesgoList,
        registroEditar.id_tipo_riesgo ?? registroEditar.id_riesgo,
        registroEditar.riesgo_nombre,
        "id_tipo_riesgo",
        "tipo_riesgo",
      );
      if (!cancelado) setTipoRiesgo(riesgoVal);

      const aduanaVal = resolverValorCombo(
        aduanaList,
        registroEditar.id_aduana ?? registroEditar.clave_aduana_3,
        registroEditar.aduana_nombre,
        "clave_aduana_3",
        "nombre_corto",
      );
      if (!cancelado) setAduana(aduanaVal);

      const areaVal = resolverValorCombo(
        areaList,
        registroEditar.id_area,
        registroEditar.area_nombre,
        "id_area",
        "nombre",
      );
      if (!cancelado) setArea(areaVal);

      if (areaVal) {
        try {
          const resU = await fetch(
            `http://localhost:8000/api/avisos/usuarios_area/${areaVal}/`,
          );
          const dataU = await resU.json();
          if (cancelado) return;

          const listaU = Array.isArray(dataU) ? dataU : [];
          setUsuarioList(listaU);

          const usuarioVal = resolverValorCombo(
            listaU,
            registroEditar.id_usuario ?? registroEditar.id_usuario_s,
            registroEditar.usuario_nombre,
            "id_usuario",
            "nombre_completo",
          );
          setUsuario(usuarioVal);
        } catch (err) {
          console.error("Error cargando usuarios del área:", err);
        }
      }
    };

    precargarEdicion();

    return () => {
      cancelado = true;
    };
  }, [
    open,
    registroEditar,
    direccionList,
    areaList,
    dependenciaList,
    tipoAlertaList,
    tipoRiesgoList,
    aduanaList,
    resetForm,
  ]);

  const handleResetAndClose = () => {
    resetForm();
    setOpen?.(false);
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
    setOpen?.(nextOpen);
  };

  const handleAreaChange = (valorSeleccionado) => {
    setArea(valorSeleccionado);

    fetch(`http://localhost:8000/api/avisos/usuarios_area/${valorSeleccionado}/`)
      .then((res) => res.json())
      .then((data) => {
        console.log("DATA Usuarios -- ", data);
        setUsuarioList(Array.isArray(data) ? data : []);

      })
      .catch((err) => console.error("Error ", err));
  };

  const handleDireccionChange = (valorSeleccionado) => {
    setDireccion(valorSeleccionado);
    
    fetch(`http://localhost:8000/api/avisos/areas/${valorSeleccionado}/`)
      .then((res) => res.json())
      .then((data) => {
        console.log("DATA AREA -- ", data);
        setAreaList(Array.isArray(data) ? data : []);

      })
      .catch((err) => console.error("Error ", err));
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

    const handleAsuntoChange = (nuevoValor) => {
    setAsunto(nuevoValor ?? "");
  };

  const getLabel = (list, selectedValue, valueKey, labelKey) => {
    const found = list?.find(
      (item) => String(item[valueKey]) === String(selectedValue),
    );
    return found ? found[labelKey] : (selectedValue ?? "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      direccion,
      area,
      asunto,
      usuario: 3,
      dependencia,
      tipoAlerta,
      tipoRiesgo,
      aduana,
      fec_cierre: null,
    };

    try {
      const res = await fetch("http://localhost:8000/api/avisos/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.text();
        console.log("El payload es ", payload);
        console.log("Status HTTP:", res.status);
        console.error("Status:", res.status, "Body:", err);
        console.error("Error del backend -->", err);
        return;
      }

      const data = await res.json();

      const avisoParaVista = {
        ...payload,
        ...data,
        direccion: getLabel(
          direccionList,
          direccion,
          "id_direccion",
          "direccion",
        ),
        area_solicitante: getLabel(areaList, area, "id_area", "nombre"),
        dependencia: getLabel(
          dependenciaList,
          dependencia,
          "id",
          "descripcion",
        ),
        tipoAlerta: getLabel(
          tipoAlertaList,
          tipoAlerta,
          "id_tipo_alerta",
          "tipo_alerta",
        ),
        tipoRiesgo: getLabel(
          tipoRiesgoList,
          tipoRiesgo,
          "id_tipo_evento",
          "tipo_evento",
        ),
        aduana: getLabel(aduanaList, aduana, "clave_aduana_3", "nombre_corto"),
      };

      console.log("Aviso creado -->", data);
      onSelectedAviso(data.id_aviso, avisoParaVista);
      // handleResetAndClose();
    } catch (error) {
      console.error("Error de red -->", error);
    }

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

              
              {/* Dependencia */}
              <CustomCombo
                data={dependenciaList}
                placeholder="Selecciona la dependencia"
                value={dependencia}
                onValueChange={handleDependenciaChange}
                itemValueKey="id"
                itemLabelKey="descripcion"
                msgTooltip="Selecciona la dependencia"
              />

              {/* 1. Dirección */}
              <CustomCombo
                data={direccionList}
                placeholder="Selecciona la dirección"
                value={direccion}
                onValueChange={handleDireccionChange}
                itemValueKey="id_direccion"
                itemLabelKey="direccion"
                msgTooltip="Selecciona la dirección"
              />

              {/* 2. Área */}
              <CustomCombo
                data={areaList}
                placeholder="Selecciona el área"
                value={area}
                onValueChange={handleAreaChange}
                itemValueKey="id"
                itemLabelKey="descripcion"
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
                itemValueKey="id_tipo_evento"
                itemLabelKey="tipo_evento"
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

              <Field className="sm:col-span-2">
                <FieldLabel htmlFor="input-asunto">Asunto</FieldLabel>
                <Input
                  id="input-asunto"
                  type="text"
                  placeholder="Asunto..."
                  value={asunto}
                  onValueChange={handleAsuntoChange}
                />
              </Field>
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

export default AvfNuevoAviso;
