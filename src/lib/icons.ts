import type { ElementType } from 'react'
import {
  Award, Briefcase, ClipboardList, Cloud, Code2, Cpu, Database, FolderGit2, Github, Globe, GraduationCap,
  Headphones, Instagram, Linkedin, Lock, Mail, MapPin, Network, Phone, Server, Shield, Star, Wrench,
} from 'lucide-react'

/** Icônes utilisables dans le contenu du site (compétences, statistiques, badges, réseaux). */
export const ICONS: Record<string, ElementType> = {
  Award, Briefcase, ClipboardList, Cloud, Code2, Cpu, Database, FolderGit2, Github, Globe, GraduationCap,
  Headphones, Instagram, Linkedin, Lock, Mail, MapPin, Network, Phone, Server, Shield, Star, Wrench,
}

export const ICON_NAMES = Object.keys(ICONS).sort()
