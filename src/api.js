export const API_NINJAS_KEY = "754cmewSI1XaMPLTU4PO6f7OFDrZeJKcO8UkNqfO";

export async function fetchRecipesByTitle(title = "chicken") {
  const response = await fetch(
    `https://api.api-ninjas.com/v1/recipe?query=${encodeURIComponent(title)}`,
    {
      headers: {
        "X-Api-Key": API_NINJAS_KEY
      }
    }
  );

  const rawText = await response.text();

  if (!response.ok) {
    throw new Error(rawText || "Request failed");
  }

  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error("Server did not return valid JSON.");
  }

  return data;
}