import type { Translations } from "@/contexts/LanguageContext";
import {
  AppWindow,
  Cloud,
  Database,
  GitBranch,
  Activity,
  Code,
  Bot,
  Vault,
} from "lucide-react";

export interface SkillWithIcon {
  name: string;
  image?: string;
  icon: string; // Displayed when a logo is absent or fails to load
}

export interface Sector {
  id: string;
  name: string;
  position: number;
  icon: React.ComponentType<{ className?: string }>;
  skills: SkillWithIcon[];
  description: string;
}

export function getSectors(t: Translations): Sector[] {
  return [
    {
      id: "programming",
      name: t.skills.sectors.programming.name,
      position: 0.08,
      icon: Code,
      skills: [
        {
          name: "Python",
          image: "/skills/programming/Python.png",
          icon: "fab fa-python",
        },
        {
          name: "JavaScript",
          image: "/skills/programming/JavaScript.png",
          icon: "fab fa-js-square",
        },
        {
          name: "TypeScript",
          image: "/skills/programming/TypeScript.png",
          icon: "fab fa-js-square",
        },
        {
          name: "Go",
          image: "/skills/programming/GoLang.png",
          icon: "fab fa-golang",
        },
        { name: "Bash", icon: "terminal" },
        { name: "PowerShell", icon: "terminal" },
      ],
      description: t.skills.sectors.programming.description,
    },
    {
      id: "web",
      name: t.skills.sectors.web.name,
      position: 0.2,
      icon: AppWindow,
      skills: [
        { name: "React.js", icon: "fab fa-react" },
        {
          name: "Next.js",
          image: "/skills/web/NextJs.png",
          icon: "fas fa-arrow-right",
        },
        { name: "Express.js", icon: "fas fa-server" },
        {
          name: "Tailwind CSS",
          image: "/skills/web/TailwindCSS.png",
          icon: "fas fa-wind",
        },
      ],
      description: t.skills.sectors.web.description,
    },
    {
      id: "cloud",
      name: t.skills.sectors.cloud.name,
      position: 0.32,
      icon: Cloud,
      skills: [
        { name: "AWS", image: "/skills/cloud/AWS.png", icon: "fab fa-aws" },
        {
          name: "Azure",
          image: "/skills/cloud/Azure.png",
          icon: "fas fa-cloud",
        },
        {
          name: "GCP",
          image: "/skills/cloud/GCP.png",
          icon: "fas fa-cloud-meatball",
        },
        {
          name: "Alibaba Cloud",
          image: "/skills/cloud/AlibabaCloud.png",
          icon: "fas fa-cloud-upload-alt",
        },
        {
          name: "Vercel",
          image: "/skills/cloud/Vercel.png",
          icon: "fas fa-bolt",
        },
        {
          name: "Netlify",
          image: "/skills/cloud/Netlify.png",
          icon: "fas fa-globe",
        },
      ],
      description: t.skills.sectors.cloud.description,
    },
    {
      id: "devops",
      name: t.skills.sectors.devops.name,
      position: 0.44,
      icon: GitBranch,
      skills: [
        {
          name: "Kubernetes",
          image: "/skills/devops/Kubernetes.png",
          icon: "fas fa-dharmachakra",
        },
        {
          name: "Docker",
          image: "/skills/devops/Docker.png",
          icon: "fab fa-docker",
        },
        {
          name: "Terraform",
          image: "/skills/devops/Terraform.png",
          icon: "fas fa-server",
        },
        {
          name: "Ansible",
          image: "/skills/devops/Ansible.png",
          icon: "fas fa-robot",
        },
        {
          name: "GitHub Actions",
          image: "/skills/devops/GitHubActions.png",
          icon: "fab fa-github-alt",
        },
        {
          name: "Argo CD",
          image: "/skills/devops/ArgoCD.png",
          icon: "fas fa-ship",
        },
        { name: "Helm", icon: "fas fa-ship" },
        { name: "Terragrunt", icon: "fas fa-layer-group" },
      ],
      description: t.skills.sectors.devops.description,
    },
    {
      id: "monitoring",
      name: t.skills.sectors.monitoring.name,
      position: 0.56,
      icon: Activity,
      skills: [
        {
          name: "Prometheus",
          image: "/skills/monitoring/Prometheus.png",
          icon: "fas fa-chart-line",
        },
        {
          name: "Grafana",
          image: "/skills/monitoring/Grafana.png",
          icon: "fas fa-chart-bar",
        },
        {
          name: "Loki",
          image: "/skills/monitoring/Loki.png",
          icon: "fas fa-database",
        },
        {
          name: "Mimir",
          image: "/skills/monitoring/Mimir.png",
          icon: "fas fa-database",
        },
        {
          name: "OpenTelemetry",
          image: "/skills/monitoring/OTel.png",
          icon: "fas fa-project-diagram",
        },
        {
          name: "Fluent Bit",
          image: "/skills/monitoring/FluentBit.png",
          icon: "fas fa-stream",
        },
      ],
      description: t.skills.sectors.monitoring.description,
    },
    {
      id: "database",
      name: t.skills.sectors.database.name,
      position: 0.68,
      icon: Database,
      skills: [
        {
          name: "PostgreSQL",
          image: "/skills/databases/Postgresql.png",
          icon: "fas fa-elephant",
        },
        {
          name: "MongoDB",
          image: "/skills/databases/MongoDB.png",
          icon: "fas fa-leaf",
        },
      ],
      description: t.skills.sectors.database.description,
    },
    {
      id: "ai",
      name: t.skills.sectors.ai.name,
      position: 0.8,
      icon: Bot,
      skills: [
        { name: "MCP", icon: "fas fa-network-wired" },
        { name: "LLM APIs", icon: "fas fa-robot" },
        {
          name: "Hugging Face",
          image: "/skills/ai/HuggingFace.png",
          icon: "fas fa-hands-helping",
        },
        {
          name: "PyTorch",
          image: "/skills/data/PyTorch.png",
          icon: "fab fa-python",
        },
        {
          name: "TensorFlow",
          image: "/skills/data/TensorFlow.png",
          icon: "fas fa-brain",
        },
        {
          name: "Pandas",
          image: "/skills/data/Pandas.png",
          icon: "fas fa-table",
        },
        {
          name: "NumPy",
          image: "/skills/data/NumPy.png",
          icon: "fas fa-calculator",
        },
        {
          name: "Scikit-Learn",
          image: "/skills/data/ScikitLearn.png",
          icon: "fas fa-cogs",
        },
        {
          name: "Matplotlib",
          image: "/skills/data/Matplotlib.png",
          icon: "fas fa-chart-bar",
        },
        {
          name: "Seaborn",
          image: "/skills/data/Seaborn.png",
          icon: "fas fa-palette",
        },
        {
          name: "Plotly",
          image: "/skills/data/Plotly.png",
          icon: "fas fa-chart-line",
        },
      ],
      description: t.skills.sectors.ai.description,
    },
    {
      id: "security",
      name: t.skills.sectors.security.name,
      position: 0.92,
      icon: Vault,
      skills: [
        { name: "Penetration Testing", icon: "fas fa-user-secret" },
        { name: "SIEM", icon: "fas fa-shield-alt" },
        { name: "Incident Response", icon: "fas fa-exclamation-triangle" },
        { name: "Digital Forensics", icon: "fas fa-search" },
      ],
      description: t.skills.sectors.security.description,
    },
  ];
}
