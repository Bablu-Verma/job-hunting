"use client";

import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

const fetchJobs = async (filters) => {
  const res = await fetch("http://localhost:5000/api/jobs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(filters),
  });

  if (!res.ok) throw new Error("Failed to fetch jobs");
  return res.json();
};

export default function JobsPage() {
  const [filters, setFilters] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const { data, isLoading, error } = useQuery({
    queryKey: ["jobs", filters],
    queryFn: () => fetchJobs(filters),
    enabled: !!filters,
  });

  console.log(data?.jobs);

  const onSubmit = (data) => setFilters(data);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Main */}
      <main className="flex-1 p-6 max-w-6xl mx-auto w-full">
        {/* Hero */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">
            Find Your Dream Job
          </h2>
          <p className="text-gray-500 mt-2">
            Search jobs by title, salary, and experience
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white/90 backdrop-blur p-6 rounded-3xl shadow-lg grid grid-cols-1 md:grid-cols-3 gap-4 border"
        >
          <Input label="Job Title" error={errors.jobTitle}>
            <input
              placeholder="e.g. Node.js Developer"
              {...register("jobTitle", { required: "Job title required" })}
              className="input"
            />
          </Input>

          <Input label="Location" error={errors.location}>
            <input
              placeholder="e.g. Delhi"
              {...register("location", { required: "Location required" })}
              className="input"
            />
          </Input>

          <Input label="Min Experience" error={errors.min_experience}>
            <input
              type="number"
              {...register("min_experience", { min: 0 })}
              className="input"
            />
          </Input>

          <Input label="Max Experience" error={errors.max_experience}>
            <input
              type="number"
              {...register("max_experience", { min: 0 })}
              className="input"
            />
          </Input>

          <Input label="Min Salary" error={errors.salary_min}>
            <input
              type="number"
              {...register("salary_min", { min: 0 })}
              className="input"
            />
          </Input>

          <Input label="Max Salary" error={errors.salary_max}>
            <input
              type="number"
              {...register("salary_max", { min: 0 })}
              className="input"
            />
          </Input>

          <Input label="Page" error={errors.page}>
            <input
              type="number"
              {...register("page", { min: 1 })}
              className="input"
            />
          </Input>

          <button className="col-span-1 md:col-span-3 bg-gradient-to-r from-pink-400 to-pink-700 text-white py-3 rounded-xl hover:opacity-90 transition font-semibold">
            {
              isLoading ? "Waiting for jobs..." : "Search Jobs"
            }
          </button>
        </form>

        {/* Results */}
        <div className="mt-10">
          {isLoading && <p className="text-center">Loading jobs...</p>}
          {error && (
            <p className="text-red-500 text-center">Error loading jobs</p>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            {data?.jobs?.length > 0 &&
              data.jobs.map((job, index) => (
                <div
                  key={index}
                  className="bg-white p-6 rounded-3xl shadow-md hover:shadow-2xl transition-all border border-gray-100 hover:border-blue-400 flex flex-col justify-between"
                >
                  {/* Top */}
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-xl font-bold text-gray-800">
                          {job.title}
                        </h2>
                        <p className="text-gray-500 text-sm">{job.company}</p>
                      </div>

                      {
                        job.postTime && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                            {job.postTime}
                          </span>
                        )
                      }
                    </div>

                    {/* Info badges */}
                    <div className="flex flex-wrap gap-2 text-sm mt-4">
                      <Badge text={`Location: 📍 ${job.location}`} />
                      <Badge text={`Experience: 💼 ${job.experience}`} />
                      <Badge text={`Salary💰 ${job.salary}`} />
                      <Badge text={`Source: 💰 ${job.source}`} />
                    </div>



                    {/* Skills */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      {job.skills?.slice(0, 10).map((skill, i) => (
                        <span
                          key={i}
                          className="bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-600 mt-4 line-clamp-3">
                      {job.desc}
                    </p>
                  </div>

                  {/* Bottom */}
                  <div className="mt-6 flex gap-3">
                    <a
                      target="_blank"
                      href={job.applyLink}
                      className="flex-1 text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-xl hover:opacity-90 transition"
                    >
                      Apply Now 🚀
                    </a>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 text-center p-6 mt-10">
        <p>© 2026 JobFinder. All rights reserved.</p>
      </footer>
    </div>
  );
}

function Input({ label, children, error }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-600">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error.message}</p>}
    </div>
  );
}

const Badge = ({ text }) => (
  <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs">
    {text}
  </span>
);
