// import React,{useRef,useEffect} from 'react'
// import Quill from 'quill'
// import 'quill/dist/quill.snow.css'; // ¡Importante! Los estilos por defecto
// export const TextEditor = ({value,onChange,placeholder}) => {

//     const editorContainerRef = useRef(null);
//   const quillInstanceRef = useRef(null);


//   useEffect(() => {
//     // Asegurarnos de que el contenedor existe y Quill no se ha inicializado ya
//     if (editorContainerRef.current && !quillInstanceRef.current) {
      
//       // 1. Inicializamos Quill
//       quillInstanceRef.current = new Quill(editorContainerRef.current, {
//         theme: 'snow',
//         placeholder: placeholder || '',
//         modules: {
//           toolbar: [
//             ['bold', 'italic', 'underline'], // Estilos básicos
//             // ['blockquote', 'code-block'],
//             [{ header: 1 }, { header: 2 }],           // Encabezados
//             [{ list: 'ordered' }, { list: 'bullet' }], // Listas
//             [{ color: [] }, { background: [] }],

//             // ['clean']                                  // Limpiar formato
//           ]
//         }
//       });

//       // 2. Si pasamos un valor inicial, lo establecemos
//       if (value) {
//         quillInstanceRef.current.root.innerHTML = value;
//       }

//       // 3. Escuchamos los cambios para enviárselos al componente padre
//       quillInstanceRef.current.on('text-change', () => {
//         if (onChange) {
//           const htmlContent = quillInstanceRef.current.root.innerHTML;
//           // Si el editor queda vacío, Quill deja un <p><br></p>, lo limpiamos si gustas
//           const cleanContent = htmlContent === '<p><br></p>' ? '' : htmlContent;
//           onChange(cleanContent);
//         }
//       });
//     }
//   }, []); // El array vacío asegura que solo se inicialice una vez al montar
//   return (
// <div className="quill-wrapper">
//   <style>{`
//       .quill-wrapper .ql-container {
//         max-height: 180px;
//         overflow-y: auto;
//         background-color: #fff;
//       }

//     `}</style>
//       {/* El div donde Quill montará el editor */}
//       <div ref={editorContainerRef}/> 
//       {/* style={{ minHeight: '180px', backgroundColor: '#fff' }} /> */}
//     </div>

//   )
// }

// export default TextEditor

import React, { useRef, useEffect } from "react";
import Quill from "quill";
import "quill/dist/quill.snow.css";

export const TextEditor = ({ value, onChange, placeholder }) => {
  const editorContainerRef = useRef(null);
  const quillInstanceRef = useRef(null);

  useEffect(() => {
    if (editorContainerRef.current && !quillInstanceRef.current) {
      const quill = new Quill(editorContainerRef.current, {
        theme: "snow",
        placeholder: placeholder || "",
        modules: {
          toolbar: [
            ["bold", "italic", "underline"],
            [{ header: 1 }, { header: 2 }],
            [{ list: "ordered" }, { list: "bullet" }],
            [{ color: [] }, { background: [] }],
          ],
          // 1. Evita que el matcher de Quill convierta etiquetas <img> pegadas en un blot de imagen
          clipboard: {
            matchers: [
              [
                "img",
                () => {
                  return new Quill.import("delta")();
                },
              ],
            ],
          },
        },
      });

      quillInstanceRef.current = quill;

      if (value) {
        quill.root.innerHTML = value;
      }

      // 2. Bloquea pegar archivos de imagen desde el portapapeles (Ctrl+V / Cmd+V / clic derecho -> Pegar)
      const handlePaste = (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;

        const tieneImagen = Array.from(items).some(
          (item) => item.kind === "file" && item.type.startsWith("image/")
        );

        if (tieneImagen) {
          e.preventDefault();
          alert("No puedes pegar imagenes")
        }
      };

      // 3. Bloquea arrastrar y soltar (drag & drop) imágenes dentro del editor
      const handleDrop = (e) => {
        const files = e.dataTransfer?.files;
        if (files && files.length > 0) {
          const tieneImagen = Array.from(files).some((file) =>
            file.type.startsWith("image/")
          );
          if (tieneImagen) {
            e.preventDefault();
          }
        }
      };

      quill.root.addEventListener("paste", handlePaste);
      quill.root.addEventListener("drop", handleDrop);

      quill.on("text-change", () => {
        if (onChange) {
          const htmlContent = quill.root.innerHTML;
          const cleanContent = htmlContent === "<p><br></p>" ? "" : htmlContent;
          onChange(cleanContent);
        }
      });

      // Limpieza de listeners al desmontar
      return () => {
        quill.root.removeEventListener("paste", handlePaste);
        quill.root.removeEventListener("drop", handleDrop);
      };
    }
  }, []);

  return (
    <div className="quill-wrapper">
      <style>{`
        .quill-wrapper .ql-container {
          max-height: 180px;
          overflow-y: auto;
          background-color: #fff;
        }
        /* Seguro extra por si llegara a insertarse alguna imagen por HTML */
        .quill-wrapper .ql-editor img {
          display: none !important;
        }
      `}</style>
      <div ref={editorContainerRef} />
    </div>
  );
};

export default TextEditor;