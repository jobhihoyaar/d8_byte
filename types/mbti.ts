import { LucideIcon } from "lucide-react";

export type MBTIType = 
  | "ISTJ" | "ISFJ" | "INFJ" | "INTJ"
  | "ISTP" | "ISFP" | "INFP" | "INTP"
  | "ESTP" | "ESFP" | "ENFP" | "ENTP"
  | "ESTJ" | "ESFJ" | "ENFJ" | "ENTJ";

export interface PersonalityDescription {
  type: MBTIType;
  name: string;
  description: string;
  strengths: string[];
  weaknesses: string[];
  relationships: string;
  careers: string[];
  icon: LucideIcon;
}

export interface Question {
  id: number;
  text: string;
  options: {
    text: string;
    dimension: "E" | "I" | "S" | "N" | "T" | "F" | "J" | "P";
  }[];
}

export interface MBTITestProps {
  onComplete: (result: MBTIType) => void;
  onClose: () => void;
} 