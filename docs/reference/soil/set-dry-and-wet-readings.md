# Set dry and wet readings

Set the raw readings in air (0 %) and in water (100 %).

```sig
UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1).setDryAndWetReadings(800, 400)
```

## Parameters

* **dry**: the **raw reading** with the probe in **air**, 0 to 1023.
  Default **800**.
* **wet**: the **raw reading** with the probe in a glass of **water up to
  the white line**, 0 to 1023. Default **400**.

## Usage notes

Every probe is a little different, and the defaults have not been measured
on the board, so calibrate each probe:

1. Show **raw reading** on the screen or in the Data Viewer.
2. Probe in **air**: write down the number. That is **dry**.
3. Probe in **water up to the white line**: write down the number. That is
   **wet**. It should be **lower** than dry.
4. Put both numbers in this block in **on start**.

Numbers outside 0 to 1023, or a dry number equal to the wet number, are
ignored and the previous calibration is kept.

## Example

A probe that read 780 in air and 380 in water.

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
soilSensor.setDryAndWetReadings(780, 380)
basic.forever(function () {
    led.plotBarGraph(soilSensor.moisture(), 100)
    basic.pause(500)
})
```

## See also

**raw reading**, **moisture**, **count soilSensor as dry below … % moisture**

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```
