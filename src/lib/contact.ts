import { personal } from '../data/content';

/** Opens a WhatsApp chat with the message already typed. The visitor still presses Send. */
export const whatsappUrl = `https://wa.me/${personal.whatsapp}?text=${encodeURIComponent(personal.whatsappMessage)}`;
