import React from 'react';
import { HiMail, HiPhone, HiLocationMarker, HiGlobe } from 'react-icons/hi';
import { FaInstagram, FaTwitter, FaLinkedin, FaYoutube, FaFacebook } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useSiteSettings } from '@/hooks/useSiteSettings';
import Image from 'next/image';

const Footer = () => {
  const { settings, loading } = useSiteSettings();
  const currentYear = new Date().getFullYear();

  const organizationLinks = [
    { text: "Hakkımızda", active: true, href: "#about" },
    { text: "Canlı Yayın", active: false, href: "#live" },
    { text: "Eski Yayınlar", active: false, href: "#publications" },
    { text: "Takım", active: false, href: "#team" },
    { text: "İletişim", active: false, href: "#contact" },
  ];

  const contactInfo = [
    {
      type: "email",
      label: "E-posta",
      value: settings?.contactEmail || "office@ggr.com.tr",
      href: settings?.contactEmail ? `mailto:${settings.contactEmail}` : "mailto:office@ggr.com.tr",
      icon: HiMail,
    },
    {
      type: "phone",
      label: "Telefon",
      value: settings?.contactPhone || "+90 506 358 19 71",
      href: settings?.contactPhone ? `tel:${settings.contactPhone}` : "tel:+905063581971",
      icon: HiPhone,
    },
    {
      type: "address",
      label: "Adres",
      value: settings?.address || "İstanbul, Türkiye",
      href: null,
      icon: HiLocationMarker,
    },
  ];

  const footerLinks = [
    { text: "Gizlilik Politikası", href: "#privacy" },
    { text: "Çerez Politikası", href: "#cookies" },
  ];

  // Social media links from site settings
  const socialMedia = [
    { icon: FaInstagram, href: settings?.socialMedia?.instagram || '#', name: 'Instagram' },
    { icon: FaTwitter, href: settings?.socialMedia?.twitter || '#', name: 'Twitter' },
    { icon: FaLinkedin, href: settings?.socialMedia?.linkedin || '#', name: 'LinkedIn' },
    { icon: FaYoutube, href: settings?.socialMedia?.youtube || '#', name: 'YouTube' },
    { icon: FaFacebook, href: settings?.socialMedia?.facebook || '#', name: 'Facebook' }
  ];

  return (
    <>
      {/* Desktop Footer */}
      <footer className="flex flex-col items-center justify-center py-10 lg:py-20 w-full bg-[linear-gradient(135deg,rgba(5,13,43,1)_4%,rgba(10,26,73,1)_48%,rgba(5,13,43,1)_100%)] space-y-8">
        <div className="flex flex-col lg:flex-row w-full max-w-[1280px] mx-auto items-start lg:items-start justify-between gap-8 lg:gap-0 px-4">
          {/* Sol blok: Logo ve sosyal medya */}
          <div className="flex flex-col w-full lg:w-[363px] items-start gap-3 relative">
            <div className="flex flex-col items-start gap-3 relative ">
              <div className="flex items-center justify-center gap-3 ">
                <img src="uploads/ggr_logo_white.svg" alt="GGR Logo" className="w-12 h-12" />

                <div className="flex flex-col h-[52px] items-start justify-center relative flex-1 ">
                  <div className="flex items-center gap-[9px] ">
                    <h1 className="relative w-11 h-5 mt-[-1.00px] font-bold text-white text-xl ">
                       GGR
                    </h1>
                  </div>
                  <p className="relative w-fit font-light text-[#ffffffcc] text-xs tracking-[0] leading-[26px] whitespace-nowrap">
                    Young Interventional Radiologists
                  </p>
                </div>
              </div>

              <p className="relative text-sm font-light text-white/70">
                GGR (Young Interventional Radiologists) is an international community of young Turkish doctors from Türkiye, the US, Azerbaijan, and beyond.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 relative w-full">
              <div className="relative ">
                <h2 className="font-semibold text-white">
                  Sosyal Medya
                </h2>
              </div>
              <div className="flex justify-start space-x-3 border-t [border-bottom-style:solid] border-[#ffffff1a] pt-2">
                {socialMedia.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 bg-[#0d235c] rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors"
                    title={social.name}
                  >
                    <social.icon className="w-4 h-4 text-white" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Orta ve sağ blok: Organizasyon ve iletişim */}
          <div className="flex flex-col sm:flex-row w-full lg:w-[373px] items-start gap-8 lg:gap-[60px] relative">
            <nav
              className="inline-flex flex-col items-start gap-2 relative self-stretch flex-[0_0_auto] w-full sm:w-auto"
              role="navigation"
              aria-label="Organization navigation"
            >
              <h2 className="relative self-stretch h-[27.77px] mt-[-1.00px] font-semibold text-white text-base tracking-[0] leading-[26px] whitespace-nowrap">
                Organizasyon
              </h2>

              <ul className="inline-flex flex-col items-start gap-4 relative list-none p-0 m-0">
                {organizationLinks.map((link, index) => (
                  <li
                    key={index}
                    className="items-center flex gap-4 relative self-stretch w-full flex-[0_0_auto]"
                  >
                    <div className="relative w-1.5 h-1.5 bg-blue-500 rounded-[3px]" />
                    <a
                      href={link.href}
                      className={`relative w-fit mt-[-1.00px] font-normal text-sm tracking-[0] leading-[normal] hover:text-white transition-colors ${
                        link.active ? "text-[#ffffff99]" : "text-[#ffffffb2]"
                      }`}
                    >
                      {link.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-col w-full sm:w-[191px] items-start gap-[5px] relative mr-0 sm:mr-[-6.00px]">
              <h2 className="relative self-stretch h-[26px] mt-[-1.00px] font-semibold text-white text-base tracking-[0] leading-[26px] whitespace-nowrap">
                
              </h2>

              <address className="flex-col items-start flex gap-4 relative self-stretch w-full flex-[0_0_auto] not-italic">
                {contactInfo.map((contact, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 relative self-stretch w-full flex-[0_0_auto]"
                  >
                    <div className="flex w-7 h-7 items-center justify-center gap-2.5 p-[7px] relative bg-[#0d235c] rounded-[5px]">
                      <div className="relative w-3.5 h-3.5">
                        <contact.icon className="w-4 h-4 text-blue-400" />
                      </div>
                    </div>

                    <div className="inline-flex flex-col relative ">
                      <div className="relative  text-[#ffffff99] text-sm  ">
                        {contact.label}
                      </div>
                      {contact.href ? (
                        <a
                          href={contact.href}
                          className="relative text-[#ffffffcc] text-sm tracking-[0]  underline hover:text-white transition-colors"
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {contact.value}
                        </a>
                      ) : (
                        <div className="relative text-[#ffffffcc] text-sm ">
                          {contact.value}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </address>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row w-full max-w-[1280px] mx-auto items-center justify-between border-t [border-bottom-style:solid] border-[#ffffff1a] pt-4 gap-4 sm:gap-0 px-4">
          <p className="text-sm text-center ">
            <span className="text-[#ffffffb2]">© {currentYear}. </span>
            <span className="font-bold text-[#ffffffcc]">
              Young Interventional Radiologists
            </span>
            <span className="text-[#ffffffb2]">. Tüm hakları saklıdır.</span>
          </p>

          <nav
            className="inline-flex items-center gap-4 "
            role="navigation"
            aria-label="Footer links"
          >
            {footerLinks.map((link, index) => (
              <a
                key={index}
                href={link.href}
                className="relative w-fit mt-[-1.00px] font-normal text-[#ffffffb2] text-sm text-center tracking-[0] leading-[16.8px] p hover:text-white transition-colors"
              >
                {link.text}
              </a>
            ))}
          </nav>
        </div>
      </footer>

     
    </>
  );
};

export default Footer;