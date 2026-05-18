"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [situation, setSituation] = useState("");

  const [mood, setMood] = useState("Bollywood Masala");

  const [loading, setLoading] = useState(false);

  const [drama, setDrama] = useState<any>(null);

  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const savedHistory = JSON.parse(
      localStorage.getItem("history") || "[]"
    );

    setHistory(savedHistory);
  }, []);

  const generateDrama = async () => {
    try {
      setLoading(true);

      const response = await fetch("/api/generate", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          situation,
          mood,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        alert(data.error);
        return;
      }

      setDrama(data.data);

      const existingHistory = JSON.parse(
        localStorage.getItem("history") || "[]"
      );

      existingHistory.unshift(data.data);

      localStorage.setItem(
        "history",
        JSON.stringify(existingHistory)
      );

      setHistory(existingHistory);
    } catch (error) {
      console.error(error);

      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // REGENERATE SCENE
  const regenerateScene = async (
    sceneIndex: number
  ) => {
    try {
      const response = await fetch("/api/generate", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          situation:
            drama.scenes[sceneIndex]
              .sceneDescription +
            " Make this scene more dramatic and cinematic.",

          mood,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        alert("Failed to regenerate scene");

        return;
      }

      const updatedDrama = { ...drama };

      if (
        data.data &&
        data.data.scenes &&
        data.data.scenes[0]
      ) {
        updatedDrama.scenes[sceneIndex] =
          data.data.scenes[0];

        setDrama(updatedDrama);
      }
    } catch (error) {
      console.error(error);

      alert("Error regenerating scene");
    }
  };

  return (
    <main className="min-h-screen bg-black text-white p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-6xl font-bold text-center text-red-500">
          🎬 AI Bollywood Script Generator
        </h1>

        <p className="text-center text-gray-400 mt-4">
          Turn ordinary situations into dramatic blockbuster scenes
        </p>

        {/* FORM */}
        <div className="bg-zinc-900 p-8 rounded-2xl mt-12">
          <h2 className="text-2xl font-bold mb-4">
            Enter Situation
          </h2>

          <textarea
            value={situation}
            onChange={(e) =>
              setSituation(e.target.value)
            }
            placeholder="Fight between two founders over sugar in coffee..."
            className="w-full h-40 bg-black border border-gray-700 rounded-xl p-4"
          />

          <h2 className="text-2xl font-bold mt-8 mb-4">
            Select Drama Mood
          </h2>

          <select
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded-xl p-4"
          >
            <option>Bollywood Masala</option>

            <option>Corporate War</option>

            <option>Romantic Drama</option>

            <option>Crime Thriller</option>

            <option>Sci-Fi Bollywood</option>
          </select>

          <button
            onClick={generateDrama}
            disabled={loading}
            className="w-full bg-red-600 hover:bg-red-700 transition-all p-4 rounded-xl mt-8 text-2xl font-bold"
          >
            {loading
              ? "Generating Drama..."
              : "Generate Drama 🎭"}
          </button>
        </div>

        {/* GENERATED DRAMA */}
        {drama && (
          <div className="mt-16">
            <h1 className="text-5xl font-bold text-red-500">
              {drama?.title || "Untitled Drama"}
            </h1>

            <p className="text-2xl italic text-gray-300 mt-4">
              {drama?.tagline ||
                "No tagline available"}
            </p>

            {/* CHARACTERS */}
            <div className="grid md:grid-cols-2 gap-6 mt-10">
              {drama?.characters?.map(
                (char: any, index: number) => (
                  <div
                    key={index}
                    className="bg-zinc-900 p-6 rounded-2xl border border-gray-700"
                  >
                    <h2 className="text-3xl font-bold text-yellow-400">
                      {char?.name}
                    </h2>

                    <p className="text-red-400 mt-2">
                      {char?.role}
                    </p>

                    <p className="text-gray-300 mt-4">
                      {char?.description}
                    </p>
                  </div>
                )
              )}
            </div>

            {/* SCENES */}
            <div className="space-y-8 mt-12">
              {drama?.scenes?.map(
                (scene: any, index: number) => (
                  <div
                    key={index}
                    className="bg-zinc-900 p-8 rounded-2xl border border-gray-700"
                  >
                    <h2 className="text-4xl font-bold text-red-500">
                      Scene {scene?.sceneIndex}:{" "}
                      {scene?.sceneTitle}
                    </h2>

                    <p className="text-gray-300 mt-6 text-lg">
                      {scene?.sceneDescription}
                    </p>

                    <div className="bg-black p-6 rounded-xl mt-6">
                      <pre className="whitespace-pre-wrap text-green-300">
                        {scene?.dialogue}
                      </pre>
                    </div>

                    <button
                      onClick={() =>
                        regenerateScene(index)
                      }
                      className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg mt-6"
                    >
                      Regenerate Scene
                    </button>
                  </div>
                )
              )}
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex gap-4 mt-10">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    window.location.href
                  );

                  alert("Link copied!");
                }}
                className="bg-blue-600 px-4 py-2 rounded-lg"
              >
                Share Drama
              </button>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    JSON.stringify(drama, null, 2)
                  );

                  alert("Script copied!");
                }}
                className="bg-green-600 px-4 py-2 rounded-lg"
              >
                Copy Script
              </button>
            </div>
          </div>
        )}

        {/* HISTORY */}
        <div className="mt-20">
          <h2 className="text-4xl font-bold mb-8">
            Previous Dramas
          </h2>

          <div className="space-y-4">
            {history?.map(
              (item: any, index: number) => (
                <div
                  key={index}
                  className="bg-zinc-900 p-4 rounded-xl border border-gray-700"
                >
                  <h3 className="text-2xl text-red-400 font-bold">
                    {item?.title ||
                      "Untitled Drama"}
                  </h3>

                  <p className="text-gray-400 mt-2">
                    {item?.tagline ||
                      "No tagline available"}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </main>
  );
}