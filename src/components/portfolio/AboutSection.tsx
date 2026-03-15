"use client";

import { motion } from "framer-motion";

export default function AboutSection() {
  return (
    <motion.section
      id="about"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      viewport={{ once: true }}
      className="mb-16"
    >
      <h2 className="text-2xl font-bold mb-6">About</h2>
      <div className="max-w-none">
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
          Hello, World! I am Haneet Singh — a Software Engineer passionate about building scalable systems,
          intelligent automation platforms, and high-performance backend architectures. I enjoy solving complex
          engineering problems and designing reliable systems that process large volumes of data efficiently.
        </p>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
          With 3+ years of experience developing backend and full-stack applications, my work focuses on
          Python-based systems using FastAPI, Flask, Celery, Redis, and MongoDB, along with React for frontend
          interfaces. I have built distributed microservices, AI-powered automation pipelines, and REST APIs
          that process thousands of records daily.
        </p>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
          Beyond development work, I enjoy studying system design, distributed architectures, and AI-driven
          systems. I focus on writing clean, scalable code and building production-ready systems that can
          handle real-world workloads.
        </p>
      </div>
    </motion.section>
  );
} 