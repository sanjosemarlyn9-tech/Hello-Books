from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import subprocess
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import subprocess
import os
from pathlib import Path
from pathlib import Path

COBOL_PROGRAM = Path(__file__).with_name("order_processor")


class OrderAPI(BaseHTTPRequestHandler):

    def send_json(self, status, data):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    def do_OPTIONS(self):
        self.send_json(200, {"message": "OK"})

    def do_POST(self):
        if self.path != "/api/order":
            self.send_json(404, {"error": "Endpoint not found"})
            return

        try:
            length = int(self.headers.get("Content-Length", 0))
            order = json.loads(self.rfile.read(length))

            price = float(order["price"])
            quantity = int(order["quantity"])

            if price <= 0 or quantity <= 0:
                self.send_json(400, {"error": "Invalid price or quantity"})
                return

            result = subprocess.run(
                [str(COBOL_PROGRAM)],
                input=f"{price}\n{quantity}\n",
                capture_output=True,
                text=True,
                check=True
            )

            subtotal_line = [
                line for line in result.stdout.splitlines()
                if "Subtotal:" in line
            ]

            if not subtotal_line:
                raise ValueError("COBOL subtotal was not returned")

            subtotal = float(subtotal_line[0].split()[-1].replace(",", ""))

            self.send_json(200, {
                "message": "Order processed by COBOL",
                "price": price,
                "quantity": quantity,
                "subtotal": subtotal
            })

        except Exception as error:
            self.send_json(500, {"error": str(error)})


port = int(os.environ.get("PORT", 8000))

server = HTTPServer(("0.0.0.0", port), OrderAPI)
print(f"Hello Books API is running on port {port}")
server.serve_forever()