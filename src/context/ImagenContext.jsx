import { createContext, useContext, useState } from 'react';

const ImagenContext = createContext(null);

export function ImagenProvider({ children }) {
  const [original, setOriginal] = useState(null);
  return (
    <ImagenContext.Provider value={{ original, setOriginal }}>{children}</ImagenContext.Provider>
  );
}

export function useImagen() {
  return useContext(ImagenContext);
}
