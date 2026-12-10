import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

/**
 * Duas famílias, ambas variáveis e servidas de public/fonts (licença OFL):
 * Archivo (eixos peso 100–900 e largura 62–125) e Inter (peso 100–900).
 * Nada é desenhado antes de as fontes carregarem, para a medição de texto ser exata.
 */
let promessa: Promise<void> | null = null;

const carregar = () => {
  if (!promessa) {
    const archivo = new FontFace('Archivo', `url(${staticFile('fonts/Archivo-Variable.ttf')})`, {
      weight: '100 900',
      stretch: '62% 125%',
    });
    const inter = new FontFace('Inter', `url(${staticFile('fonts/Inter-Variable.ttf')})`, {weight: '100 900'});
    promessa = Promise.all([archivo.load(), inter.load()]).then((fs) => {
      fs.forEach((f) => document.fonts.add(f));
    });
  }
  return promessa;
};

export const PortaoDeFontes: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [pronto, setPronto] = useState(false);
  const [espera] = useState(() => delayRender('Carregando Archivo e Inter'));
  useEffect(() => {
    carregar().then(() => {
      setPronto(true);
      continueRender(espera);
    });
  }, [espera]);
  return pronto ? <>{children}</> : null;
};
