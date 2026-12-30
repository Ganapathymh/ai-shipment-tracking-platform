# The shipment chat agent can ask Python to check status or ETA in PostgreSQL.
import json
import os

from dotenv import load_dotenv
from openai import OpenAI

from shipment_db import get_shipment_eta, get_shipment_status

load_dotenv()

# The key comes from the process environment, which load_dotenv can populate.
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


# Describe the two available tools to the model, including the required container number.
tools = [
    {
        "type": "function",
        "name": "get_shipment_status",
        "description": "Get the current shipment status using a container number.",
        "parameters": {
            "type": "object",
            "properties": {
                "container_number": {
                    "type": "string",
                    "description": "Container number such as ABC123"
                }
            },
            "required": ["container_number"],
            "additionalProperties": False
        },
        "strict": True
    },
    {
        "type": "function",
        "name": "get_shipment_eta",
        "description": "Get the estimated arrival date of a shipment using its container number.",
        "parameters": {
            "type": "object",
            "properties": {
                "container_number": {
                    "type": "string",
                    "description": "Container number such as XYZ456"
                }
            },
            "required": ["container_number"],
            "additionalProperties": False
        },
        "strict": True
    }
]


def run_agent(user_message):
    # Send the user's message and the supported tool descriptions to the model.
    response = client.responses.create(
        model="gpt-4o-mini",
        input=user_message,
        tools=tools
    )

    # Map each supported tool name to the real Python function that runs the SQL.
    tool_calls = {
        "get_shipment_status": get_shipment_status,
        "get_shipment_eta": get_shipment_eta
    }

    # Limit how many times the agent can process tool requests for one message.
    max_rounds = 5

    for _ in range(max_rounds):
        tool_results = []

        for item in response.output:

            # Model output can include tool requests or text. Only tool requests are executed here.
            if item.type == "function_call":
                print("AI requested tool:", item.name)

                try:
                    tool_name = item.name
                    # Convert the arguments from the model's JSON string into a Python dictionary.
                    tool_args = json.loads(item.arguments)

                    tool_result = tool_calls[tool_name](
                        tool_args["container_number"]
                    )

                # A tool failure is sent back as a result so the model can explain it.
                except Exception as e:
                    tool_result = {"error": str(e)}

                tool_results.append({
                    "type": "function_call_output",
                    # The call ID connects this result to the model's original tool request.
                    "call_id": item.call_id,
                    "output": json.dumps(tool_result)
                })

        # A response with no tool calls can be returned to the caller as the final text.
        if not tool_results:
            return response.output_text

        response = client.responses.create(
            model="gpt-4o-mini",
            # Continue from the response that requested these tools.
            previous_response_id=response.id,
            tools=tools,
            input=tool_results
        )

    print("Maximum tool-calling rounds reached.")

    return "Agent stopped: maximum tool-calling rounds reached."


# Run a single chat from the terminal when this file is executed directly.
if __name__ == "__main__":
    user_message = input("Enter your message: ")
    print(run_agent(user_message))