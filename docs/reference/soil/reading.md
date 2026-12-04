# Raw reading

Read the raw value from the soil moisture sensor.

```sig
UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1).reading()
```

## Returns

* A whole number from **0** to **1023**: the average of several analog
  samples. **Wetter soil reads lower.**

## Usage notes

Use this block to find your probe's numbers for **set dry and wet readings**: note the
reading in **air** (dry) and in a glass of **water up to the white line**
(wet). Every reading also updates the dry/moist state, so it can fire the
**on soilSensor drying out / getting wet** events.

| You see | It means |
|---|---|
| About **0** | **AOUT** is not on the chosen terminal, or **VCC** is not on **3.3V**. |
| Almost the same in air and water | The probe may need more than 3.3V; see the guide. |

## Example

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
basic.forever(function () {
    serial.writeValue("soil", soilSensor.reading())
    basic.pause(200)
})
```

## See also

**moisture**, **set dry and wet readings**, **set soilSensor smoothing to … readings**

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```
