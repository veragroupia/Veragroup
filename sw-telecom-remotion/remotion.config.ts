import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(18);
Config.setPixelFormat('yuv420p');
// Os efeitos de @remotion/effects (light leak, aberração cromática) usam WebGL2.
// Neste ambiente não há GPU: 'swangle' roda o WebGL por software (SwiftShader).
// Numa máquina com placa de vídeo, troque por 'angle' para renderizar mais rápido.
Config.setChromiumOpenGlRenderer(process.env.REMOTION_GL === 'angle' ? 'angle' : 'swangle');
Config.setOverwriteOutput(true);
