#include <WiFi.h>
#include <WebServer.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* API_KEY = "PillZenSecur3T0k3n2026!";

WebServer server(80);

int batteryLevel = 95;
String deviceId = "esp32-pill-zen-v1";
String deviceName = "PillZen Dispenser";

// Pin for dispensing mechanism (e.g. servo or motor)
const int DISPENSE_PIN = 2;

void handleCors() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Authorization");
}

void handleOptions() {
  handleCors();
  server.send(204);
}

void handleGetStatus() {
  handleCors();
  
  if (server.hasHeader("Authorization") == false || server.header("Authorization") != String("Bearer ") + API_KEY) {
    server.send(401, "application/json", "{\"error\":\"Unauthorized\"}");
    return;
  }

  String json = "{";
  json += "\"id\":\"" + deviceId + "\",";
  json += "\"name\":\"" + deviceName + "\",";
  json += "\"connected\":true,";
  json += "\"batteryLevel\":" + String(batteryLevel) + ",";
  json += "\"status\":\"online\"";
  json += "}";
  server.send(200, "application/json", json);
}

void handlePostCommand() {
  handleCors();
  
  if (server.hasHeader("Authorization") == false || server.header("Authorization") != String("Bearer ") + API_KEY) {
    server.send(401, "application/json", "{\"error\":\"Unauthorized\"}");
    return;
  }
  
  if (server.hasArg("plain") == false) {
    server.send(400, "application/json", "{\"error\":\"Body not received\"}");
    return;
  }
  
  String body = server.arg("plain");
  // Simple check for "dispense" command
  if (body.indexOf("dispense") != -1) {
    Serial.println("Dispense command received!");
    
    // Trigger dispensing mechanism: oscillate to shake/push pills out
    for (int i = 0; i < 4; i++) {
      digitalWrite(DISPENSE_PIN, HIGH);
      delay(250);
      digitalWrite(DISPENSE_PIN, LOW);
      delay(250);
    }
    
    // Slightly decrease battery as simulation
    if(batteryLevel > 0) batteryLevel--;

    server.send(200, "application/json", "{\"status\":\"success\",\"message\":\"Dispensed\"}");
  } else {
    server.send(400, "application/json", "{\"status\":\"error\",\"message\":\"Unknown command\"}");
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(DISPENSE_PIN, OUTPUT);
  digitalWrite(DISPENSE_PIN, LOW);

  WiFi.begin(ssid, password);
  Serial.println("Connecting to WiFi..");
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.print(".");
  }
  
  Serial.println("");
  Serial.println("Connected to WiFi!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());

  const char * headerkeys[] = {"Authorization"} ;
  size_t headerkeyssize = sizeof(headerkeys)/sizeof(char*);
  server.collectHeaders(headerkeys, headerkeyssize);

  // Setup routes
  server.on("/api/status", HTTP_OPTIONS, handleOptions);
  server.on("/api/status", HTTP_GET, handleGetStatus);
  
  server.on("/api/command", HTTP_OPTIONS, handleOptions);
  server.on("/api/command", HTTP_POST, handlePostCommand);

  server.begin();
  Serial.println("HTTP server started");
}

void loop() {
  server.handleClient();
}
