"use client";

import { useTheme } from "next-themes@0.4.6";
import { Toaster as Sonner, ToasterProps } from "sonner@2.0.3";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <>
      <style>{`
        .smartwatts-toast {
          background: linear-gradient(135deg, #009CD1 0%, #79e381 100%) !important;
          border: none !important;
          border-radius: 16px !important;
          box-shadow: 0 8px 32px rgba(0,156,209,0.25) !important;
          color: #ffffff !important;
          font-family: inherit !important;
        }
        .smartwatts-toast [data-title] {
          color: #ffffff !important;
          font-weight: 700 !important;
        }
        .smartwatts-toast [data-description] {
          color: rgba(255,255,255,0.75) !important;
          font-size: 12px !important;
        }
        .smartwatts-toast [data-close-button] {
          background: rgba(255,255,255,0.2) !important;
          border: 1px solid rgba(255,255,255,0.3) !important;
          color: #ffffff !important;
        }
        .smartwatts-toast [data-icon] {
          color: #ffffff !important;
        }
        .smartwatts-toast-error {
          background: linear-gradient(135deg, #E11D48 0%, #881337 100%) !important;
          border: none !important;
          border-radius: 16px !important;
          box-shadow: 0 8px 32px rgba(225,29,72,0.25) !important;
          color: #ffffff !important;
        }
        .smartwatts-toast-error [data-title] {
          color: #ffffff !important;
          font-weight: 700 !important;
        }
        .smartwatts-toast-error [data-description] {
          color: rgba(255,255,255,0.75) !important;
          font-size: 12px !important;
        }
        .smartwatts-toast-error [data-close-button] {
          background: rgba(255,255,255,0.2) !important;
          border: 1px solid rgba(255,255,255,0.3) !important;
          color: #ffffff !important;
        }
        .smartwatts-toast-warning {
          background: linear-gradient(135deg, #F59E0B 0%, #B45309 100%) !important;
          border: none !important;
          border-radius: 16px !important;
          box-shadow: 0 8px 32px rgba(245,158,11,0.25) !important;
          color: #ffffff !important;
        }
        .smartwatts-toast-warning [data-title] {
          color: #ffffff !important;
          font-weight: 700 !important;
        }
        .smartwatts-toast-warning [data-description] {
          color: rgba(255,255,255,0.75) !important;
          font-size: 12px !important;
        }
        .smartwatts-toast-warning [data-close-button] {
          background: rgba(255,255,255,0.2) !important;
          border: 1px solid rgba(255,255,255,0.3) !important;
          color: #ffffff !important;
        }
      `}</style>

      <Sonner
        theme={theme as ToasterProps["theme"]}
        className="toaster group"
        position="top-right"
        style={{ "--border-radius": "16px", "--font": "inherit" } as React.CSSProperties}
        toastOptions={{
          classNames: {
            toast: "smartwatts-toast",
            error: "smartwatts-toast-error",
            warning: "smartwatts-toast-warning",
            title: "!font-bold !text-white",
            description: "!text-white/70 !text-xs",
            actionButton: "!bg-white !text-[#009CD1] !font-bold !rounded-xl",
            cancelButton: "!bg-white/20 !text-white !font-bold !rounded-xl",
            closeButton: "!border-white/20 !text-white hover:!bg-white/20",
          },
        }}
        {...props}
      />
    </>
  );
};

export { Toaster };