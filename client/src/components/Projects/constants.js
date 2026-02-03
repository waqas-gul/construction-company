// constants.js
import {
    FileText,
    User,
    Calendar,
    DollarSign,
    MapPin,
    Users,
    Activity,
    CheckCircle,
} from "lucide-react";

export const STEPS = [
    {
        id: 1,
        title: "Basic Info",
        icon: FileText,
        description: "Project foundation",
    },
    {
        id: 2,
        title: "Client Details",
        icon: User,
        description: "Client information",
    },
    { id: 3, title: "Timeline", icon: Calendar, description: "Schedule & dates" },
    {
        id: 4,
        title: "Budget",
        icon: DollarSign,
        description: "Financial planning",
    },
    { id: 5, title: "Location", icon: MapPin, description: "Project site" },
    { id: 6, title: "Team & Tags", icon: Users, description: "Team members" },
    {
        id: 7,
        title: "Progress & Status",
        icon: Activity,
        description: "Tracking",
    },
    { id: 8, title: "Review", icon: CheckCircle, description: "Final check" },
];

export const PROJECT_TYPES = [
    "construction",
    "software-development",
    "marketing",
    "research",
    "consulting",
    "event",
    "manufacturing",
    "infrastructure",
    "other",
];

export const PRIORITIES = [
    { value: "low", label: "Low", color: "text-green-600" },
    { value: "medium", label: "Medium", color: "text-yellow-600" },
    { value: "high", label: "High", color: "text-orange-600" },
    { value: "critical", label: "Critical", color: "text-red-600" },
];

export const STATUS_OPTIONS = [
    {
        value: "planning",
        label: "Planning",
        color: "text-blue-600",
        bgColor: "bg-blue-100",
    },
    {
        value: "active",
        label: "Active",
        color: "text-green-600",
        bgColor: "bg-green-100",
    },
    {
        value: "on-hold",
        label: "On Hold",
        color: "text-yellow-600",
        bgColor: "bg-yellow-100",
    },
    {
        value: "completed",
        label: "Completed",
        color: "text-purple-600",
        bgColor: "bg-purple-100",
    },
    {
        value: "cancelled",
        label: "Cancelled",
        color: "text-red-600",
        bgColor: "bg-red-100",
    },
];

export const CURRENCY_OPTIONS = [
    { value: "USD", label: "USD" },
    { value: "EUR", label: "EUR" },
    { value: "GBP", label: "GBP" },
    { value: "INR", label: "INR" },
    { value: "CAD", label: "CAD" },
    { value: "AUD", label: "AUD" },
];

export const INITIAL_FORM_DATA = {
    name: "",
    code: "",
    description: "",
    client: "",
    clientContact: { name: "", email: "", phone: "" },
    startDate: "",
    endDate: "",
    budget: { total: "", spent: "0", contingency: "0", currency: "USD" },
    location: {
        address: "",
        city: "",
        state: "",
        country: "",
        zipCode: "",
        coordinates: { lat: "", lng: "" },
    },
    projectType: "other",
    priority: "medium",
    status: "planning",
    progress: 0,
    tags: [],
    teamMembers: [],
    manager: "",
    sites: [],
    milestones: [],
    attachments: [],
    isActive: true,
};