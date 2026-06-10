# Monitor HC-05 local

App local para leer el modulo Bluetooth HC-05 como puerto serial desde Chrome o Edge.

## Como usarla

1. Empareja el HC-05 en Windows desde **Configuracion > Bluetooth y dispositivos**.
2. Si pide PIN, prueba `1234` o `0000`.
3. En PowerShell, entra a esta carpeta y ejecuta `.\iniciar.ps1`.
4. Deja baudios en `9600`, porque tu Arduino usa `BT.begin(9600)`.
5. Pulsa **Conectar** y elige el puerto `COM` del HC-05.

Tambien puedes abrir manualmente `http://127.0.0.1:5173` si el navegador no se abre solo.

## Importante

Tu sketch actual manda por Bluetooth estos textos:

- `INICIO`
- `Avanzando`
- `Detenido`
- `Girando a la derecha`
- `Girando a la izquierda`

La app muestra cualquier linea que llegue por serial. Si quieres ver color, distancia, HSV o contadores reales desde Arduino, agrega mas `BT.println(...)` en tu sketch.

Ejemplo simple para mandar sensores:

```cpp
BT.print("COLOR:");
BT.print(colorDetectado);
BT.print(", H:");
BT.print(avgH);
BT.print(", S:");
BT.print(avgS);
BT.print(", V:");
BT.print(avgV);
BT.print(", D:");
BT.print(vueltasDerecha);
BT.print(", I:");
BT.print(vueltasIzquierda);
BT.print(", O:");
BT.println(obstaculos);
```
