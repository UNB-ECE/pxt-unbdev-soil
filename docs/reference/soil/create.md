# Create a soil moisture sensor

Create a capacitive soil moisture sensor on a UNBdev.board pin terminal.

```sig
UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
```

The block makes a variable called **soilSensor** that holds the sensor. All
the other soil blocks use that variable.

## Parameters

* **terminal**: the terminal the sensor's **AOUT** wire is connected to:
  **P0**, **P1**, or **P2**. **P1** is the default.

## Returns

* A soil moisture sensor. It starts with the default calibration (dry 800,
  wet 400) and dry threshold (30 %).

## Wiring

| Sensor wire | UNBdev.board terminal |
|---|---|
| **AOUT** (yellow) | **P1** (or the terminal chosen in the block) |
| **VCC** (red) | **3.3V** |
| **GND** (black) | **GND** |

* Power the sensor from **3.3V**, not a servo header's **+5V**.
* Each of **P0**, **P1** and **P2** is also wired to a servo header. Do not
  use a pin whose servo header has a servo plugged in.
* **P0** also carries the micro:bit's sound, so tones and music disturb the
  reading. **P8** cannot read an analog voltage and is not offered.

## Put it in on start

Place this block in **on start**, before anything else uses **soilSensor**.

## Example

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
basic.forever(function () {
    basic.showNumber(soilSensor.moisture())
    basic.pause(1000)
})
```

## See also

**moisture**, **raw reading**, **set dry and wet readings**, **count soilSensor as dry below … % moisture**

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```
