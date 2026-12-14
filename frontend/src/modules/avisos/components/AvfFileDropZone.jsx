import React, {useState,useRef} from 'react'
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { UploadCloud,FileText,X } from 'lucide-react';

export const AvfFileDropZone = ({onFilesChange}) => {
const [files,setFiles] = useState([]);
const [isDragging, setIsDragging] = useState(false);
const fileInputRef = useRef(null);

//manejar cuando el archivo cae en la zona

const addFiles = (fileList) => {
  if(!fileList || fileList.length === 0 ) return;
  const incoming = Array.from(fileList);
  setFiles((prev) => {
    const updated = [...prev,...incoming];
    onFilesChange?.(updated);
    return updated;
  });
};

const removeFile = (indexToRemove,e) => {
  e.stopPropagation();
  setFiles((prev) => {
    const updated = prev.filter((_,idx) => idx !== indexToRemove);
    onFilesChange?.(updated);
    return updated;
  });
};


const handleDrop = (e) =>{
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);

    // if (e.dataTransfer.files && e.dataTransfer.files.length > 0){
    //     setFile(e.dataTransfer.files[0]);
    // }
};

//Manejar la seleccion tradicional por el boton/input
const handleFileChange = (e) =>{
    // if(e.target.files && e.target.files.length > 0){
    //     setFile(e.target.files[0]);
    // }
    addFiles(e.target.files);
    e.target.value = ''; // Permite volver a seleccionar el mismo archivo si se borró
  };


//Abrir el selector de archivos al hacer click en la tarjeta
const onCardClick = () =>{
    fileInputRef.current?.click();
}

  return (
    // <div className='max-w-md mx-auto mt-3'>
    <div className='w-full mx-auto mt-3'>

        <input type='file' multiple ref={fileInputRef} onChange={handleFileChange} className='hidden' 
        // Puedes agregar accept=".pdf,.png,.jpg" si quieres filtrar tipos
        />

       <Card
        // onClick={onCardClick}
        onClick = {() => fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed p-8 text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-3 ${
          isDragging 
            ? 'border-primary bg-primary/5' 
            : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
      >
       {files.length > 0 ? (
          <div
            className="flex flex-col gap-2 w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {files.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex items-center gap-3 bg-secondary/50 p-2.5 rounded-lg w-full justify-between"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileText className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-sm font-medium truncate">{item.name}</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  onClick={(e) => removeFile(idx, e)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="p-3 bg-primary/10 rounded-full text-primary">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">
                Arrastra tus archivos aquí o{' '}
                <span className="text-primary underline">búscalos</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Soporta cualquier tipo de archivo y múltiples selecciones
              </p>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default AvfFileDropZone;