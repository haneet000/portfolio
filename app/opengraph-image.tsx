import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt =
  "Haneet Singh — Software Engineer | Python, Java, Kafka, Distributed Systems";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#05070D",
          backgroundImage:
            "radial-gradient(circle at 75% 28%, rgba(34, 211, 238, 0.22), transparent 45%), radial-gradient(circle at 22% 78%, rgba(139, 92, 246, 0.22), transparent 45%)",
          padding: "64px",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
          border: "1px solid rgba(34, 211, 238, 0.22)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "20px",
            color: "#22D3EE",
            letterSpacing: "0.08em",
          }}
        >
          <span>EVENT_STREAM // BROKER ONLINE</span>
          <span style={{ color: "#A3E635" }}>200 OK · ACK</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 800,
              letterSpacing: "-0.03em",
              lineHeight: 1.02,
            }}
          >
            HANEET SINGH
          </div>
          <div
            style={{
              fontSize: "30px",
              color: "#CBD5E1",
              maxWidth: "920px",
              lineHeight: 1.35,
            }}
          >
            Software Engineer — Backend, Distributed Systems & Event-Driven Architecture
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            fontSize: "20px",
            color: "#94A3B8",
          }}
        >
          {["Python · FastAPI", "Java · Spring Boot", "Kafka · RabbitMQ", "Mumbai, India"].map(
            (chip) => (
              <div
                key={chip}
                style={{
                  padding: "10px 20px",
                  borderRadius: "999px",
                  border: "1px solid rgba(148, 163, 184, 0.28)",
                  background: "rgba(11, 16, 29, 0.85)",
                  color: "#E2E8F0",
                }}
              >
                {chip}
              </div>
            )
          )}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
