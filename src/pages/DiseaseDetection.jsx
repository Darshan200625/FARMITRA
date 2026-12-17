
import { useState, useEffect } from "react";
import axios from "axios";

function DiseaseDetection() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Render Flask API URL
  const DISEASE_API_URL = import.meta.env.VITE_DISEASE_API_URL;

  // Clean up image preview URL
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Select Leaf Image
  const handleImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  // Detect Disease
  const handleDetect = async () => {
    if (!image) {
      alert("Please select a leaf image.");
      return;
    }

    if (!DISEASE_API_URL) {
      setResult({
        success: false,
        message: "Disease API URL is not configured. Add VITE_DISEASE_API_URL to your frontend environment variables."
      });
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    try {
      setLoading(true);
      setResult(null);

      const apiUrl =
        `${DISEASE_API_URL.replace(/\/+$/, "")}/predict`;

      const res = await axios.post(apiUrl, formData, {
        timeout: 120000
      });

      console.log("Disease Detection Result:", res.data);

      setResult(res.data);

    } catch (err) {
      console.error("Disease Detection Error:", err);

      let message = "Unable to connect to Disease Detection server.";

      if (err.response) {
        message =
          err.response.data?.message ||
          `Server error: ${err.response.status}`;
      } else if (err.code === "ECONNABORTED") {
        message = "Detection request timed out. Please try again.";
      } else if (err.message) {
        message = err.message;
      }

      setResult({
        success: false,
        message
      });

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 flex justify-center items-center p-6">

      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-[500px]">

        {/* Heading */}
        <h1 className="text-3xl font-bold text-center text-green-700">
          🌱 FarmMitra Disease Detection
        </h1>

        <p className="text-center text-gray-500 mt-2">
          Upload a plant leaf image to detect diseases using AI
        </p>

        {/* Image Upload */}
        <input
          type="file"
          accept="image/*"
          onChange={handleImage}
          className="mt-6 w-full border rounded-lg p-2"
        />

        {/* Image Preview */}
        {preview && (
          <div className="mt-6">
            <p className="font-semibold text-gray-700 mb-2">
              Selected Leaf
            </p>

            <img
              src={preview}
              alt="Selected plant leaf"
              className="rounded-xl h-72 w-full object-cover border"
            />
          </div>
        )}

        {/* Detect Button */}
        <button
          onClick={handleDetect}
          disabled={loading || !image}
          className={`mt-6 w-full text-white py-3 rounded-lg font-semibold transition ${
            loading || !image
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "🤖 Detecting..." : "🔍 Detect Disease"}
        </button>

        {/* Result */}
        {result && result.success && (
          <div className="mt-6 bg-green-50 border border-green-200 p-5 rounded-xl">

            <h2 className="text-xl font-bold text-green-700 mb-4">
              🌱 Detection Result
            </h2>

            <div className="mb-3">
              <p className="text-gray-600 text-sm">Disease</p>
              <p className="font-bold text-lg text-gray-800">
                {result.disease}
              </p>
            </div>

            <div className="mb-3">
              <p className="text-gray-600 text-sm">AI Confidence</p>
              <p className="font-bold text-lg text-green-700">
                {result.confidence}%
              </p>
            </div>

            <div className="mb-3">
              <p className="text-gray-600 text-sm">Treatment</p>
              <p className="text-gray-800">
                {result.treatment}
              </p>
            </div>

            <div>
              <p className="text-gray-600 text-sm">Prevention</p>
              <p className="text-gray-800">
                {result.prevention}
              </p>
            </div>

          </div>
        )}

        {/* Error Result */}
        {result && !result.success && (
          <div className="mt-6 bg-red-50 border border-red-200 p-5 rounded-xl">

            <h2 className="font-bold text-red-700">
              Detection Failed
            </h2>

            <p className="text-red-600 mt-2">
              {result.message || "Unable to detect disease."}
            </p>

          </div>
        )}

      </div>
    </div>
  );
}

export default DiseaseDetection;
