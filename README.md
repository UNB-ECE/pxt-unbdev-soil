# pxt-unbdev-soil

Independently importable Microsoft MakeCode extension for a capacitive soil
moisture sensor (Capacitive Soil Moisture Sensor v1.2) on UNBdev.board. The
probe's **AOUT** wire connects to the **P0**, **P1**, or **P2** pin terminal.

This is a sensor extension, separate from the base
[`pxt-unbdev-board`](https://github.com/UNB-ECE/pxt-unbdev-board) extension.
Like the other UNBdev.board sensor extensions it depends on the board
package, so importing it also installs that package and the project is
micro:bit V2 only. The sensor itself is read with the micro:bit's own analog
input, not the routed controller transport.

## Import

Add `https://github.com/UNB-ECE/pxt-unbdev-soil` in the MakeCode Extensions
dialog. The package declares:

```json
"unbdev-board": "github:unb-ece/pxt-unbdev-board#v0.3.0"
```

## Blocks

After import, the **UNBdev.board Soil Moisture** category provides:

* **UNBdev.board soil moisture sensor on P0/P1/P2** — create an instance and
  a variable called **soilSensor**.
* **moisture (%)** — 0 % in air to 100 % in water.
* **raw reading** — the raw averaged reading, 0 to 1023 (wetter reads lower).
* **is soilSensor dry?** — `true` below the dry threshold.
* **on soilSensor drying out / getting wet** — run code when the soil changes state.
* **set dry and wet readings** and **count soilSensor as dry below … % moisture** — tune the
  sensor.
* **set soilSensor smoothing to … readings** (advanced) — smoothing.

A typical program:

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
soilSensor.onSoilState(UNBdevSoil.SoilState.Dry, function () {
    basic.showIcon(IconNames.Sad)
})
basic.forever(function () {
    led.plotBarGraph(soilSensor.moisture(), 100)
    basic.pause(500)
})
```

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```

## Hardware

* A Capacitive Soil Moisture Sensor v1.2 (**GND**, **VCC**, **AOUT**)
* **AOUT** to the **P1** terminal (default), **VCC** to **3.3V**, **GND** to
  **GND**
* Never power it from a servo header's **+5V** without first measuring that
  **AOUT** stays below 3.3 V.

The default calibration (dry 800, wet 400) is a starting point only;
calibrate each probe. See [the soil moisture guide](docs/soil-moisture.md)
for wiring, calibration, events, an example, troubleshooting, and the
physical verification list.

## Development

```sh
npm install
npx pxt target microbit
npx pxt install
npx pxt test             # build and compile test.ts
npm run asserts          # run the test.ts assertions in Node
```

## Verification status

The extension and its routing, moisture, and dry/moist tests compile with
`pxt test`. That only type-checks `test.ts`, so `npm run asserts` (also run in
CI) executes its assertions in Node. Physical behavior remains pending:

* readings in air, water, and dry and damp soil on P0, P1, and P2;
* whether the probe works on 3.3V;
* the default calibration against at least two probes;
* dry and moist events firing once per change.

Treat the examples as API documentation, not a hardware validation claim.

## License

MIT
