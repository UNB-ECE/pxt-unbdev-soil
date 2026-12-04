# Soil moisture sensor

The soil moisture sensor is the common **Capacitive Soil Moisture Sensor
v1.2**: a black probe with a white line printed across it and a 3-wire cable
(**GND**, **VCC**, **AOUT**). It measures how much water is in the soil
around the probe. Unlike a resistive probe it has no bare metal in the soil,
so it does not corrode.

The sensor reads **lower when the soil is wetter**. The extension turns that
into a **moisture** percentage that goes **up** with water: 0 % in air, 100 %
in water.

It is read with the micro:bit's own analog input; it does not use a Click
socket or the board controller. Importing the extension does not affect a
program that does not use the soil blocks.

## Connect the sensor

Use the screw terminals (or the matching gator-clip pads), labelled **GND,
P0, P1, P2, P8, 3.3V**:

| Sensor wire | Connects to | Pin |
|---|---|---|
| **AOUT** (yellow) | **P1** terminal | P1 |
| **VCC** (red) | **3.3V** terminal | |
| **GND** (black) | **GND** terminal | |

* Power the sensor from **3.3V**, not a servo header's **+5V**, so **AOUT**
  never goes above the micro:bit pin's 3.3 V rating.
* **P1** is the default; **P0** and **P2** also work. Each of P0, P1 and P2 is
  also wired to a servo header, so do not use a pin whose servo header has a
  servo plugged in. **P0** also carries the micro:bit's sound output, so tones
  and music disturb the reading.
* If you also use the water sensor, give each sensor its own pin, for example
  water on **P2** and soil on **P1**.
* **P8** cannot read an analog voltage and is not offered.
* Push the probe into the soil **up to the white line** only. Keep the
  electronics at the top of the probe dry.

### If the reading does not change

Some v1.2 boards use a timer chip (NE555) that needs about 4.5 V and does not
work properly on 3.3V: the reading barely changes between air and water.
Check the chip on the back of the probe. If it is marked **NE555**, ask your
instructor before powering it from +5V: the output must be measured first to
make sure it stays below 3.3 V.

## Blocks

Open the **UNBdev.board Soil Moisture** category and place the create block in
**on start**:

* **UNBdev.board soil moisture sensor on P0/P1/P2** — creates an instance and
  a variable called **soilSensor**.
* **moisture (%)** — 0 % (dry) to 100 % (wet), between the two calibration
  readings.
* **raw reading** — the raw averaged reading, 0 to 1023. Wetter soil reads
  lower.
* **is soilSensor dry?** — `true` when the moisture is below the dry threshold.
* **on soilSensor drying out / getting wet** — runs code when the soil changes state.
* **set dry and wet readings** — the raw readings in air and in water.
* **count soilSensor as dry below … % moisture** — the moisture percentage below which the soil
  counts as dry.
* **set soilSensor smoothing to … readings** (advanced) — how many samples each
  reading averages.

A plant monitor that shows a sad face when the soil dries out:

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
soilSensor.onSoilState(UNBdevSoil.SoilState.Dry, function () {
    basic.showIcon(IconNames.Sad)
})
soilSensor.onSoilState(UNBdevSoil.SoilState.Moist, function () {
    basic.showIcon(IconNames.Happy)
})
```

## Calibration

| Setting | Default | Meaning |
|---|---|---|
| Dry reading | `800` | Raw reading in air; **moisture** is 0 % here. |
| Wet reading | `400` | Raw reading in a glass of water up to the white line; **moisture** is 100 % here. |
| Dry threshold | `30` % | Below this moisture the soil counts as dry. |
| Samples | `5` | Readings averaged per measurement. |

The defaults are typical values only and have **not** been measured on the
board. Calibrate every probe:

1. Send the raw reading to the Data Viewer:

   ```blocks
   let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
   basic.forever(function () {
       serial.writeValue("soil", soilSensor.reading())
       basic.pause(200)
   })
   ```

2. Note the number with the probe in **air**: that is **dry**.
3. Put the probe in a glass of **water up to the white line** and note the
   number: that is **wet**. It should be lower than dry.
4. Put both numbers in **set dry and wet readings** in **on start**.

Readings outside the calibration are clamped, so **moisture** is always 0 to
100. Calibration readings outside 0 to 1023, or a dry reading equal to the
wet reading, are ignored and the previous calibration is kept.

Real soil is never as wet as a glass of water. Damp potting soil usually
reads somewhere around 40 to 70 %, so a dry threshold of about 30 % is a
reasonable start: water the plant, wait a few minutes, and adjust.

## Dry and moist

Moist soil becomes **dry** when the moisture goes **below** the threshold.
Dry soil becomes **moist** again only when the moisture reaches **5 %
above** the threshold. That gap stops a reading that sits on the threshold
from firing the events over and over.

MakeCode sets up the **on soilSensor …** events after **on start**, so the create
block in **on start** has made the sensor before the events use it. The first
**on soilSensor …** block starts a background check every 500 ms. The sensor
starts as **moist**, so a probe that is already in dry soil (or in air) fires
the **drying out** event once when the program starts.

## Example: plant watering alarm

Beep and show the moisture when the plant needs water. The buttons are not
used, so the program works the same on the green Rev 4.1 and the black Rev
5.2 board.

```typescript
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
soilSensor.calibrate(800, 400)
soilSensor.setThreshold(30)
soilSensor.onSoilState(UNBdevSoil.SoilState.Dry, function () {
    music.playTone(Note.C5, music.beat(BeatFraction.Quarter))
    music.playTone(Note.G4, music.beat(BeatFraction.Quarter))
})
basic.forever(function () {
    if (soilSensor.isDry()) {
        basic.showIcon(IconNames.Sad)
    } else {
        led.plotBarGraph(soilSensor.moisture(), 100)
    }
    serial.writeValue("moisture", soilSensor.moisture())
    basic.pause(500)
})
```

## Troubleshooting

| Symptom | Check |
|---|---|
| Reading near 0 all the time | **AOUT** is on the terminal chosen in the create block, and **VCC** is on **3.3V**. |
| Reading barely changes between air and water | The probe may have an NE555 chip that needs more than 3.3V; see *If the reading does not change*. |
| Moisture goes down when you water | The dry and wet numbers in **set dry and wet readings** are swapped. |
| Reading jumps around | Increase the samples per reading, keep music off **P0**, and check the cable. |
| Always dry in damp soil | Lower the dry threshold, or calibrate with your own numbers. |

## Provenance

Written for UNB-ECE, following the UNBdev.board water sensor extension. The
wiring follows the UNB Dev Board Student Guide: the 3.3V terminal supplies up
to 1 A and each GPIO pin 15 mA, and P0, P1 and P2 each also have a servo
header. The extension adds:

* a class whose calibration and dry/moist state belong to one sensor;
* a moisture percentage that rises with water although the probe's reading
  falls;
* a dry threshold in percent with hysteresis, and dry/moist events;
* a terminal choice limited to the analog-capable UNBdev.board terminals.

## Verification status

The block and TypeScript APIs compile against the micro:bit MakeCode target
(v9 and the v8 b.Board editor) with `unbdev-board` v0.3.0, which limits
projects to micro:bit V2. `pxt test` compiles the pure routing, moisture, and
dry/moist tests in `test.ts`, and `scripts/run-asserts.cjs` executes their
assertions in Node; CI runs both. Physical behavior remains **pending** and
must be recorded before this module is described as a supported sensor:

* readings in air, in water, and in dry and damp soil on P0, P1, and P2;
* whether the probe works on 3.3V, and which timer chip it uses;
* the default calibration against at least two probes;
* dry and moist events firing once per change;
* the board revision and micro:bit version used.

Until that record exists, treat the examples as API documentation, not a
hardware validation claim.
