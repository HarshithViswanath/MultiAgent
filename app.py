
from flask import Flask, render_template, request, jsonify
from pipeline import run_research_pipeline

app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/research", methods=["POST"])
def research():

    try:
        data = request.get_json()
        topic = data.get("topic", "").strip()

        if not topic:
            return jsonify({
                "error": "Please enter a research topic"
            }), 400

        result = run_research_pipeline(topic)

        return jsonify({
            "success": True,
            "search_results": result["search_results"],
            "scraped_content": result["scraped_content"],
            "report": result["report"],
            "feedback": result["feedback"]
        })

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
