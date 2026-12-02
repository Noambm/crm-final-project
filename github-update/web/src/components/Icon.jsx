import React from 'react';
import {
  LuLayoutDashboard, LuTarget, LuUsers, LuPackage, LuReceipt, LuShoppingBag, LuSquareCheck, LuSiren,
  LuSettings, LuMessageCircle, LuPlus, LuSearch, LuRefreshCw, LuTable2, LuKanban, LuTrash2, LuX, LuSend,
  LuFileText, LuBot, LuChevronDown, LuArrowLeft, LuWorkflow, LuDatabase, LuMail, LuShieldCheck, LuSparkles,
  LuGithub, LuFolderOpen, LuZap, LuBrain, LuCheck, LuMenu, LuHeadphones, LuLaptop, LuSmartphone, LuSpeaker,
  LuMonitor, LuShoppingCart, LuUser, LuTruck, LuStore, LuMinus, LuBadgeCheck, LuLogOut, LuCreditCard, LuRotateCcw,
  LuPhone, LuArrowRight, LuInfo, LuCircleCheckBig, LuTicket } from 'react-icons/lu';
import { FaTelegramPlane, FaWhatsapp } from 'react-icons/fa';

const MAP = {
  dashboard: LuLayoutDashboard, leads: LuTarget, customers: LuUsers, orders: LuPackage, invoices: LuReceipt,
  products: LuShoppingBag, tasks: LuSquareCheck, errors: LuSiren, ticket: LuTicket, settings: LuSettings, chat: LuMessageCircle,
  plus: LuPlus, search: LuSearch, refresh: LuRefreshCw, table: LuTable2, kanban: LuKanban, trash: LuTrash2,
  close: LuX, send: LuSend, file: LuFileText, bot: LuBot, chevron: LuChevronDown, back: LuArrowLeft,
  workflow: LuWorkflow, db: LuDatabase, mail: LuMail, shield: LuShieldCheck, sparkles: LuSparkles,
  github: LuGithub, drive: LuFolderOpen, zap: LuZap, brain: LuBrain, check: LuCheck, menu: LuMenu, telegram: FaTelegramPlane, whatsapp: FaWhatsapp,
  headphones: LuHeadphones, laptop: LuLaptop, smartphone: LuSmartphone, speaker: LuSpeaker, monitor: LuMonitor, cart: LuShoppingCart,
  user: LuUser, truck: LuTruck, store: LuStore, minus: LuMinus, badge: LuBadgeCheck, logout: LuLogOut, card: LuCreditCard,
  undo: LuRotateCcw, phone: LuPhone, arrowRight: LuArrowRight, info: LuInfo, checkBig: LuCircleCheckBig, bag: LuShoppingBag
};

export default function Icon({ name, size = 18, ...rest }) {
  const Cmp = MAP[name] || LuSparkles;
  return <Cmp size={size} aria-hidden="true" {...rest} />;
}
