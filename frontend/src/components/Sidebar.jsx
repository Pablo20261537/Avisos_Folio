import React, { useState } from "react";
import {
  Users,
  ShieldCheck,
  FileText,
  User,
  ChevronRight,
  ChevronDown,
  ChartLine,
  BadgeQuestionMark,
  SquareDimensions,
  Ship,
  Logs,
  ClipboardMinus,
  Search,
  BookSearch,
  House,
} from "lucide-react";

function Sidebar({ collapsed, currentView, onNavigate }) {
  // 1. Estado de submenús: se agrega AvisosLayout
  const [openSubmenus, setOpenSubmenus] = useState({
    Catalogos: true,
    AvisosLayout: false,
  });

  const toggleSubmenu = (menuId) => {
    if (collapsed) return;
    setOpenSubmenus((prev) => ({
      ...prev,
      [menuId]: !prev[menuId],
    }));
  };

  // 2. mainMenu: DetalleAvisosFolio pasa a ser subItem de AvisosLayout
  const mainMenu = [
    { id: 'dashboard', label: 'HOME', icon: House },
    //{ id: 'modulo01', label: 'Modulo_01', icon: FileText },
    //{ id: 'modulo02', label: 'Modulo_02', icon: FileText },
    {
      id: 'avisos',
      label: 'AVISOS',
      icon: FileText,
      // subItems: [
      //   { id: 'detalles', label: 'DetalleAvisosFolio' },
      // ],
    },

    { id: 'perfil', label: 'Mi Perfil', icon: User },
    // { id: 'TablaAvisos', label: 'TablaAvisos', icon: FileText },
    { 
      id: 'Catalogos', label: 'Catalogos', icon: BookSearch,
      subItems: [
        { id: "cat_usuarios", label: "Usuarios" },
        { id: "cat_mercancia", label: "Mercancia" },
        { id: "cat_tincidencia", label: "Tipo de Incidencia" },
        { id: "cat_marcaafect", label: "Marca Afectada" },
        { id: "cat_submarcafec", label: "Submarca Afectada" },
      ],
    },

  ];

  return (
    <aside className={`sia-sidebar ${collapsed ? "w-20" : "w-64"}`}>
      {/* LOGO INSTITUCIONAL SUPERIOR */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        {!collapsed ? (
          <div className="sia-sidebar-logo-box">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-white text-[#4E232E] flex items-center justify-center font-bold text-[10px]">
                SIA
              </div>
              <span className="font-extrabold text-white text-sm tracking-wide">
                AVISOS FOLIO SIA 
              </span>
            </div>
            <p className="text-[9px] text-amber-200/90 font-semibold tracking-tight uppercase mt-1 leading-tight text-center">
              SISTEMA DE AVISOS FOLIO
            </p>
          </div>
        ) : (
          <div className="mx-auto bg-white text-[#4E232E] rounded-xl w-10 h-10 flex items-center justify-center font-bold text-xs shadow-xs">
            SIA
          </div>
        )}
      </div>

      {/* MENÚ DE NAVEGACIÓN */}
      <div className="flex-1 overflow-y-auto px-3 py-5 pb-20 space-y-6 scrollbar-thin">
        {/* SECCIÓN FUNCIONES PRINCIPALES */}
        <div>
          {!collapsed ? (
            <p className="px-3 text-[10px] font-bold text-amber-300/90 uppercase tracking-widest mb-2">
              FUNCIONES DEL SISTEMA
            </p>
          ) : (
            <div className="h-px bg-white/15 my-2 mx-2"></div>
          )}

          <nav className="space-y-1">
            {mainMenu.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              const hasSubItems = item.subItems && item.subItems.length > 0;
              const isExpanded = openSubmenus[item.id];

              return (
                <div key={item.id} className="space-y-1">
                  {/* 3. onClick: al tener subItems, alterna el submenú y también navega a item.id */}
                  <button
                    onClick={() => {
                      if (hasSubItems && !collapsed) {
                        toggleSubmenu(item.id);
                      }
                      onNavigate(item.id);
                    }}
                    title={collapsed ? item.label : ""}
                    className={`sia-sidebar-item ${
                      isActive
                        ? "bg-white/15 text-white font-bold border border-white/20 shadow-2xs"
                        : ""
                    } ${collapsed ? "justify-center" : ""}`}
                  >
                    <Icon
                      size={17}
                      className={
                        isActive ? "text-amber-300" : "text-amber-200/80"
                      }
                    />
                    {!collapsed && (
                      <span className="truncate flex-1 text-left">
                        {item.label}
                      </span>
                    )}

                    {!collapsed && hasSubItems && (
                      <span className="text-white/60">
                        {isExpanded ? (
                          <ChevronDown size={14} />
                        ) : (
                          <ChevronRight size={14} />
                        )}
                      </span>
                    )}
                    {!collapsed && !hasSubItems && isActive && (
                      <ChevronRight size={14} className="text-amber-300" />
                    )}
                  </button>

                  {!collapsed && hasSubItems && isExpanded && (
                    <div className="pl-9 pr-2 py-1 space-y-1 border-l-2 border-white/20 ml-4 my-1">
                      {item.subItems.map((sub) => {
                        const isSubActive = currentView === sub.id;
                        return (
                          <button
                            key={sub.id}
                            onClick={() => onNavigate(sub.id)}
                            className={`sia-sidebar-subitem ${
                              isSubActive ? "sia-sidebar-subitem-active" : ""
                            }`}
                          >
                            {sub.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;