const PROFILE = {
  name: "Bozy Bonifacio",
  title: "DevOps Engineer | Cloud Engineer",
  location: "Cainta, Rizal, Philippines",
  email: "bozy.bonifacio@gmail.com",
  phone: "+63 918 604 0773",
  linkedin: "https://www.linkedin.com/in/bozy-bonifacio-0554991a6",
  website: "https://bozybonifacio.github.io/publicprofile/",
  summary: "DevOps Engineer and Cloud Engineer with 10+ years of experience in infrastructure, cloud platforms, automation, application support, and software delivery, plus earlier experience in application development. Strong hands-on background in Azure, AWS, Terraform, Kubernetes, Azure DevOps, Databricks, GitOps, cloud networking, storage, monitoring, incident response, and compliance-aware operations.",
  targetRoles: ["DevOps Engineer", "Cloud Engineer", "Azure Engineer", "Platform Engineer", "Site Reliability Engineer"],
  certifications: [
    "Microsoft Certified: Azure Solutions Architect Expert",
    "Microsoft Certified: Azure DevOps Engineer Expert",
    "Couchbase Certified Associate Architect with Capella",
    "Verified International Academic Qualifications"
  ],
  skills: [
    "Microsoft Azure", "AWS", "Terraform", "Kubernetes", "Azure Kubernetes Service", "Azure DevOps",
    "CI/CD", "FluxCD", "GitOps", "Azure Databricks", "Storage Accounts", "Key Vault", "VNet",
    "Application Gateway", "Datadog", "OpenShift", "Red Hat Enterprise Linux", "Windows",
    "Cloud Security", "Cost Optimization", "ISO", "GDPR", ".NET", "C#", "ASP.NET", "SQL Server"
  ],
  experience: [
    {
      role: "Cloud Engineer",
      company: "Satellite Office Solutions Pty Ltd",
      period: "October 2025 - Present",
      highlights: [
        "Builds and maintains scalable, secure, and reliable Azure cloud infrastructure.",
        "Manages infrastructure, networking, and storage services.",
        "Improves reliability, scalability, performance, and incident response.",
        "Applies cloud security best practices and supports ISO and GDPR compliance.",
        "Performs cost and security optimization reviews."
      ]
    },
    {
      role: "Development Operations Engineer / DevOps Engineer",
      company: "Satellite Office Solutions Pty Ltd (Axi deployment)",
      period: "July 2024 - October 2025",
      highlights: [
        "Supported trading applications on Azure in a client-facing production environment.",
        "Worked with AKS, Azure VM, Azure Databricks, Azure DevOps Pipeline, Storage Accounts, Key Vault, VNet, and Application Gateway.",
        "Used Datadog for logging and FluxCD for GitOps workflows."
      ]
    },
    {
      role: "Software Consultant (DevOps)",
      company: "Optimum Solutions Pte Ltd",
      period: "December 2022 - June 2024",
      highlights: [
        "Supported implementation, upgrades, and operations for banking products.",
        "Worked with Windows, Red Hat Enterprise Linux, and Red Hat OpenShift Container Platform."
      ]
    }
  ]
};

function corsHeaders(origin = "*") {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  };
}

function json(data, status = 200, origin = "*") {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...corsHeaders(origin)
    }
  });
}

function normalize(text) {
  return (text || "").toLowerCase().trim();
}

function ruleBasedAnswer(question) {
  const q = normalize(question);

  if (!q) return "Ask about Bozy's target roles, Azure experience, certifications, recent experience, platforms, or contact details.";
  if (/target|role|position|job title|fit/.test(q)) {
    return `Bozy is best aligned for ${PROFILE.targetRoles.slice(0, 3).join(", ")}, with strong emphasis on Azure infrastructure, CI/CD, Kubernetes, Terraform, cloud security, and production support.`;
  }
  if (/cert|certification|certified/.test(q)) {
    return `Certifications: ${PROFILE.certifications.join("; ")}.`;
  }
  if (/contact|email|phone|linkedin|location/.test(q)) {
    return `Contact: ${PROFILE.email}, ${PROFILE.phone}, ${PROFILE.location}. LinkedIn: ${PROFILE.linkedin}`;
  }
  if (/azure|cloud|stack|technology|technolog|kubernetes|terraform|databricks|aks|devops/.test(q)) {
    return `Core cloud and DevOps stack: ${PROFILE.skills.slice(0, 18).join(", ")}.`;
  }
  if (/recent|latest|current|present|now/.test(q)) {
    const latest = PROFILE.experience[0];
    return `Most recent role: ${latest.role} at ${latest.company} (${latest.period}). Highlights: ${latest.highlights.join(" ")}`;
  }
  if (/linux|windows|openshift|platform|operating system|os/.test(q)) {
    return "Bozy has supported Windows, Red Hat Enterprise Linux, OpenShift, Azure cloud services, and Kubernetes-based environments.";
  }
  if (/summary|about|introduce|who is/.test(q)) {
    return PROFILE.summary;
  }

  return null;
}

async function callOpenAI(apiKey, question) {
  const prompt = `You answer questions about a professional profile. Only answer using the profile data below. If the answer is not supported by the profile, say that the information is not listed in the profile. Keep answers concise, recruiter-friendly, and factual.\n\nPROFILE:\n${JSON.stringify(PROFILE, null, 2)}\n\nUSER QUESTION:\n${question}`;

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      input: prompt,
      max_output_tokens: 220
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenAI API error: ${response.status} ${text}`);
  }

  const data = await response.json();
  return data.output_text || "I could not generate a response right now.";
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "*";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "profile-chatbot-worker" }, 200, origin);
    }

    if (request.method === "POST" && url.pathname === "/chat") {
      try {
        const body = await request.json();
        const question = typeof body?.message === "string" ? body.message : "";
        const local = ruleBasedAnswer(question);
        if (local) {
          return json({ reply: local, source: "rules" }, 200, origin);
        }

        if (!env.OPENAI_API_KEY) {
          return json({
            reply: "This bot is running in low-cost mode and can answer profile basics. For broader questions, add OPENAI_API_KEY to the Worker secrets.",
            source: "fallback"
          }, 200, origin);
        }

        const reply = await callOpenAI(env.OPENAI_API_KEY, question);
        return json({ reply, source: "openai" }, 200, origin);
      } catch (error) {
        return json({ reply: "The chatbot backend hit an error. Check Worker logs and secrets.", error: String(error) }, 500, origin);
      }
    }

    return json({ error: "Not found" }, 404, origin);
  }
};
