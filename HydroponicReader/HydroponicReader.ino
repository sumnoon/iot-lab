// ESP32-WROOM + 3.3 V auto-direction RS-485 interface
#include <ModbusMaster.h>
ModbusMaster node;
const int pumpPin = 25;
const float limitC = 24.0;

void setup() {
  Serial.begin(115200);
  Serial2.begin(9600, SERIAL_8N1, 16, 17);
  node.begin(1, Serial2);
  pinMode(pumpPin, OUTPUT);
  digitalWrite(pumpPin, LOW);
}

void loop() {
  uint8_t result = node.readHoldingRegisters(0, 3);
  if (result == 0) {
    float tempC = node.getResponseBuffer(0) / 10.0;
    float ph = node.getResponseBuffer(1) / 100.0;
    float mV = node.getResponseBuffer(2) / 10.0;
    Serial.print("Water C: ");
    Serial.println(tempC, 1);
    Serial.print("pH: ");
    Serial.println(ph, 2);
    Serial.print("mV: ");
    Serial.println(mV, 1);
    digitalWrite(pumpPin, tempC > limitC ? HIGH : LOW);
  } else {
    digitalWrite(pumpPin, LOW);
    Serial.print("Read failed, code ");
    Serial.println(result);
  }
  delay(2000);
}
