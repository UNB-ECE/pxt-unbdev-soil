# Samples per reading

Set how many analog samples each soil reading averages.

```sig
UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1).setSamples(5)
```

## Parameters

* **count**: 1 to 20 samples. Default **5**. Values outside that range are
  limited to it.

## Usage notes

This block is in the **more** section because most programs do not need it.
More samples give a steadier reading but take longer: samples are 5 ms apart,
so 20 samples take about 100 ms.

## Example

```blocks
let soilSensor = UNBdevSoil.createSoilSensor(UNBdevSoil.Terminal.P1)
soilSensor.setSamples(10)
basic.forever(function () {
    serial.writeValue("soil", soilSensor.reading())
    basic.pause(200)
})
```

## See also

**soil reading**

```package
unbdev-soil=github:UNB-ECE/pxt-unbdev-soil
```
