const PROFILE_CONTEXT = `
Bozy Bonifacio is a DevOps Engineer and Cloud Engineer based in Cainta, Rizal, Philippines.

Target roles:
- DevOps Engineer
- Cloud Engineer

Professional summary:
DevOps Engineer and Cloud Engineer with 10+ years of experience in infrastructure, cloud platforms, automation, application support, and software delivery, plus earlier experience in application development. Strong hands-on background in Azure, AWS, Terraform, Kubernetes, Azure DevOps, Databricks, GitOps, cloud networking, storage, monitoring, incident response, and compliance-aware operations.

Core skills:
- Microsoft Azure
- AWS
- Terraform
- Kubernetes
- Azure Kubernetes Service (AKS)
- Azure DevOps
- CI/CD
- FluxCD
- GitOps
- Azure Databricks
- Storage Accounts
- Key Vault
- VNet
- Application Gateway
- Datadog
- OpenShift
- Red Hat Enterprise Linux
- Windows
- Cloud Security
- Cost Optimization
- ISO
- GDPR

Experience highlights:
1) Cloud Engineer, Satellite Office Solutions Pty Ltd, October 2025 to Present, Philippines
- Builds and maintains scalable, secure, and reliable cloud infrastructure on Azure.
- Designs, deploys, and manages infrastructure, networking, and storage services.
- Improves reliability, scalability, performance, and incident response for business-critical systems.
- Applies cloud security best practices and supports compliance requirements including ISO and GDPR.
- Performs cost and security optimization reviews and documents operational processes.

2) Development Operations Engineer / DevOps Engineer, Satellite Office Solutions Pty Ltd (Axi deployment), July 2024 to October 2025, Philippines
- Supported trading applications on Azure in a client-facing production environment.
- Worked with Azure Kubernetes Service, Azure VM, Azure Databricks, Azure DevOps Pipeline, Storage Accounts, Key Vault, VNet, and Application Gateway.
- Used Datadog for logging and FluxCD for Kubernetes GitOps workflows.

3) Software Consultant (DevOps), Optimum Solutions Pte Ltd, December 2022 to June 2024, Singapore
- Supported implementation, upgrade, and operations for private banking products at United Overseas Bank.
- Worked with services running on Windows, Red Hat Enterprise Linux, and Red Hat OpenShift Container Platform.
- Delivered enterprise DevOps and platform support in a regulated environment.

4) DevOps Engineer, DysrupIT Pty Ltd, August 2022 to November 2022, Philippines
- Provided operational support for clustered Couchbase NoSQL databases used by Royal Caribbean Cruises.
- Worked in Linux-based production environments using Red Hat Enterprise Linux.

5) DevOps Engineer, Willis Towers Watson, March 2015 to July 2022, Taguig, Philippines
- Maintained automated build and continuous integration processes to improve software delivery.
- Worked with development and QA teams to design scalable, performance-focused solutions.
- Researched and introduced tools to improve the agile development environment.

6) Application Developer and earlier roles, November 2005 to March 2015, Philippines
- Built and supported applications using .NET, C#, ASP.NET, MVC, JavaScript, SQL Server, and TDD practices.
- Held earlier Application Developer and IT Developer roles at Willis Towers Watson, kgb Philippines, Ingenico Group, and Transcom.

Certifications:
- Microsoft Certified: Azure Solutions Architect Expert
- Microsoft Certified: Azure DevOps Engineer Expert
- Couchbase Certified Associate Architect with Capella
- Verified International Academic Qualifications

Education:
- AMA University, Bachelor of Science in Information Technology (2001 to 2005)

Contact:
- Email: bozy.bonifacio@gmail.com
- Phone: +63 918 604 0773
- LinkedIn: linkedin.com/in/bozy-bonifacio-0554991a6
- Personal Site: bozybonifacio.github.io/publicprofile/
`;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...CORS_HEADERS
    }
  });
}

function sanitizeMessage(value) {
  if (!value || typeof value !== "string") return "";
  return value.trim().slice(0, 1200);
}

function getFallbackAnswer(question) {
  const q = question.toLowerCase();

  if (/target role|roles|position|job title|looking for/.test(q)) {
    return "Bozy is targeting DevOps Engineer and Cloud Engineer roles, especially positions focused on Azure infrastructure, CI/CD, Kubernetes, Terraform, cloud security, and production support.";
  }
  if (/cloud|stack|azure|kubernetes|terraform|databricks|devops/.test(q)) {
    return "Bozy's cloud and DevOps stack includes Microsoft Azure, AWS, Terraform, Kubernetes, AKS, Azure DevOps, CI/CD, Azure Databricks, Storage Accounts, Key Vault, VNet, Application Gateway, Datadog, FluxCD, GitOps, OpenShift, Windows, and Red Hat Enterprise Linux.";
  }
  if (/certification|certified|certificate/.test(q)) {
    return "Bozy holds Microsoft Certified: Azure Solutions Architect Expert, Microsoft Certified: Azure DevOps Engineer Expert, Couchbase Certified Associate Architect with Capella, and Verified International Academic Qualifications.";
  }
  if (/recent|current|latest|present|experience/.test(q)) {
    return "Most recently, Bozy has worked as a Cloud Engineer and DevOps Engineer through Satellite Office Solutions, supporting Azure infrastructure, cloud operations, trading applications, AKS, Azure Databricks, Azure DevOps Pipeline, Datadog, and FluxCD.";
  }
  if (/contact|email|phone|linkedin|location/.test(q)) {
    return "Bozy is based in Cainta, Rizal, Philippines. Contact: bozy.bonifacio@gmail.com, +63 918 604 0773, and linkedin.com/in/bozy-bonifacio-0554991a6.";
  }
  return "Bozy is a DevOps Engineer and Cloud Engineer with strong Azure, Kubernetes, Terraform, CI/CD, cloud security, and production support experience. Ask about his skills, certifications, recent roles, or contact details.";
}

function buildMessages(question) {
  return [
    {
      role: "system",
      content:
        "You are a recruiter-facing profile assistant for Bozy Bonifacio. Answer only using the provided profile context. Be concise, factual, and helpful. If the answer is not in the profile context, say that the profile does not provide that detail. Do not invent experience, projects, metrics, dates, or certifications."
    },
    {
      role: "system",
      content: `PROFILE CONTEXT:\n${PROFILE_CONTEXT}`
    },
    {
      role: "user",
      content: question
    }
  ];
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, provider: "cloudflare-workers-ai" });
    }

    if (request.method === "GET" && url.pathname === "/") {
      return json({
        ok: true,
        message: "Profile chatbot backend is running.",
        endpoints: ["GET /health", "POST /chat"]
      });
    }

    if (request.method === "POST" && url.pathname === "/chat") {
      try {
        const body = await request.json();
        const question = sanitizeMessage(body?.message);

        if (!question) {
          return json({ error: "Message is required." }, 400);
        }

        if (!env.AI || typeof env.AI.run !== "function") {
          return json({ reply: getFallbackAnswer(question), mode: "fallback" });
        }

        const model = env.AI_MODEL || "@cf/meta/llama-3.1-8b-instruct-fast";
        const result = await env.AI.run(model, {
          messages: buildMessages(question),
          max_tokens: 350,
          temperature: 0.2
        });

        const reply =
          result?.response ||
          result?.result?.response ||
          result?.text ||
          getFallbackAnswer(question);

        return json({ reply, mode: "ai", model });
      } catch (error) {
        return json({
          reply: "The chatbot backend had an error, so a fallback profile answer is being returned.",
          fallback: true,
          detail: String(error?.message || error)
        }, 200);
      }
    }

    return json({ error: "Not found." }, 404);
  }
};
