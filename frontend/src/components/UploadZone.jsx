import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Leaf } from 'lucide-react';

function UploadZone({ onFileSelected }) {
  const onDrop = useCallback(acceptedFiles => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      onFileSelected(acceptedFiles[0]);
    }
  }, [onFileSelected]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    maxFiles: 1
  });

  return (
    <div 
      {...getRootProps()} 
      className={`upload-zone ${isDragActive ? 'active' : ''}`}
    >
      <input {...getInputProps()} />
      <Leaf size={48} className="upload-icon mx-auto" />
      <p className="upload-text">
        {isDragActive ? "Drop grain here..." : "Select Rice Image"}
      </p>
      <p className="upload-hint">Drag & drop or click to upload</p>
    </div>
  );
}

export default UploadZone;
