// Agua no Porao: ESP32 com sensor de nivel e presenca de agua.
// Regra igual a do nucleo web: limiar por ambiente, presenca no piso,
// sinal de vida periodico e buzzer local mesmo sem rede.
// Segredos de Wi-Fi ficam fora do repositorio, em secrets.h local.
#include <Arduino.h>
#include <esp_task_wdt.h>
static const int PINO_PRESENCA = 27;
static const int PINO_BUZZER = 26;
static const int PINO_TRIGGER = 25;
static const int PINO_ECHO = 33;
static const float LIMIAR_CM = 8.0f;
static const float ALTURA_SENSOR_CM = 60.0f;
float lerNivelCm() {
  digitalWrite(PINO_TRIGGER, LOW); delayMicroseconds(2);
  digitalWrite(PINO_TRIGGER, HIGH); delayMicroseconds(10);
  digitalWrite(PINO_TRIGGER, LOW);
  long duracao = pulseIn(PINO_ECHO, HIGH, 30000);
  if (duracao == 0) return -1.0f;
  float distancia = duracao * 0.0343f / 2.0f;
  float nivel = ALTURA_SENSOR_CM - distancia;
  return nivel < 0 ? 0 : nivel;
}
void setup() {
  pinMode(PINO_PRESENCA, INPUT_PULLUP);
  pinMode(PINO_BUZZER, OUTPUT);
  pinMode(PINO_TRIGGER, OUTPUT);
  pinMode(PINO_ECHO, INPUT);
  Serial.begin(115200);
  // Watchdog de 30 s: loop travado reinicia o no em vez de calar o alarme.
  esp_task_wdt_init(30, true);
  esp_task_wdt_add(NULL);
}
void loop() {
  float nivel = lerNivelCm();
  bool molhado = digitalRead(PINO_PRESENCA) == LOW;
  bool alerta = molhado || (nivel >= 0 && nivel >= LIMIAR_CM);
  digitalWrite(PINO_BUZZER, alerta ? HIGH : LOW);
  Serial.printf("nivel_cm=%.1f presenca=%d alerta=%d heartbeat=1\n", nivel, molhado ? 1 : 0, alerta ? 1 : 0);
  esp_task_wdt_reset();  // alimenta so depois de leitura e buzzer feitos
  delay(10000);
}
