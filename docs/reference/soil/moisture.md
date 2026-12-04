# Moisture

Read the soil moisture as a percentage.

```sig
UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1).moisture()
```

## Returns

* A whole number from **0** (as dry as air) to **100** (as wet as water).

## Usage notes

The probe reads **lower** when wetter; this block turns that around so the
number goes **up** with water:

```
moisture % = (dry - reading) × 100 / (dry - wet)
```

where **dry** and **wet** are the readings from **set dry and wet readings** (800 and 400 by
default). The result is clamped to 0 to 100. Damp potting soil usually reads
around 40 to 70 %.

## Example

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
basic.forever(function () {
    led.plotBarGraph(soilSensor.moisture(), 100)
    basic.pause(500)
})
```

## See also

**raw reading**, **set dry and wet readings**, **is soilSensor dry?**

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```
