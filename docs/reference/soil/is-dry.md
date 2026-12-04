# Is the soil dry?

Check whether the soil is drier than the dry threshold.

```sig
UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1).isDry()
```

## Returns

* **true** when the soil is dry, **false** when it is moist.

## Usage notes

* Moist soil becomes **dry** when the **moisture** goes **below** the
  threshold (30 % by default).
* Dry soil becomes **moist** again only at **5 % above** the threshold, so a
  reading on the threshold does not flicker.

This block takes a new reading each time it runs.

## Example

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
basic.forever(function () {
    if (soilSensor.isDry()) {
        basic.showIcon(IconNames.Sad)
    } else {
        basic.showIcon(IconNames.Happy)
    }
    basic.pause(1000)
})
```

## See also

**count soilSensor as dry below … % moisture**, **on soilSensor drying out / getting wet**, **moisture**

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```
