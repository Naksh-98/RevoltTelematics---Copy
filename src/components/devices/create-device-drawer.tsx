"use client";

import type { FormEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { countries } from "@/lib/constants/devices";
import type { NewDeviceInput } from "@/types/devices";

const inputCls =
  "h-8 rounded-lg bg-surface-container-low px-3 text-body-md text-on-surface shadow-inner placeholder:text-outline focus:ring-1 focus:ring-primary focus:outline-none";

function Label({ children }: { children: string }) {
  return (
    <span className="font-label-md text-label-md text-on-surface">
      {children} <span className="text-error">*</span>
    </span>
  );
}

export function CreateDeviceDrawer({ open, dealers, onClose, onCreate }: { open: boolean; dealers: string[]; onClose: () => void; onCreate: (d: NewDeviceInput) => void }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    onCreate({
      imei: String(f.get("imei")),
      name: String(f.get("name")),
      serial: String(f.get("serial")),
      vin: String(f.get("vin")),
      dealer: String(f.get("dealer")),
      state: String(f.get("state")),
      city: String(f.get("city")),
      country: String(f.get("country")),
    });
  };

  return (
    <Modal open={open} onClose={onClose} variant="right" size="max-w-lg" labelledBy="create-device-title">
      <form onSubmit={submit} className="flex h-full flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-surface-container-high bg-surface-container-low px-space-xl py-space-lg">
            <div>
              {/* <div className="font-label-sm text-label-sm font-semibold tracking-wider text-primary uppercase">Telemetry Registration</div> */}
              <h2 id="create-device-title" className="font-headline-sm text-headline-sm text-on-surface">
                Create New Device
              </h2>
            </div>
            <button type="button" onClick={onClose} className="rounded-lg p-1 text-outline hover:bg-surface-container-high hover:text-on-surface" aria-label="Close">
              <Icon name="close" className="text-[22px]" />
            </button>
          </div>

          <div className="flex flex-col gap-space-md p-space-xl">
            <div className="flex items-start gap-2 rounded-lg bg-surface-container-low p-3 font-body-sm text-body-sm text-on-surface-variant">
              <Icon name="info" className="mt-0.5 text-[18px] text-primary" />
              <span>Fields marked with asterisk (*) generate the unique cryptographically bound shadow record in the primary MQTT message broker.</span>
            </div>

            <label className="flex flex-col gap-1">
              <Label>IMEI</Label>
              <input name="imei" required pattern="\d{15}" inputMode="numeric" placeholder="e.g. 864920048192841" className={`${inputCls} font-metric-mono`} />
              <span className="font-body-sm text-body-sm text-outline">Must be exactly 15 digits.</span>
            </label>

            <div className="grid grid-cols-2 gap-space-md">
              <label className="flex flex-col gap-1">
                <Label>Device Name</Label>
                <input name="name" required placeholder="e.g. Ather 450X Fleet-09" className={inputCls} />
              </label>
              <label className="flex flex-col gap-1">
                <Label>Serial No (S/N)</Label>
                <input name="serial" required placeholder="e.g. SN-2025-EV1042" className={`${inputCls} font-metric-mono`} />
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <Label>Vehicle Identification Number (VIN)</Label>
              <input name="vin" required minLength={17} maxLength={17} placeholder="e.g. ME4JF50E9P1048821" className={`${inputCls} font-metric-mono uppercase`} />
            </label>

            <div className="grid grid-cols-2 gap-space-md">
              <label className="flex flex-col gap-1">
                <Label>Authorized Dealer</Label>
                <select name="dealer" className={inputCls}>
                  {dealers.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <Label>State / Province</Label>
                <input name="state" required placeholder="e.g. Karnataka" className={inputCls} />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-space-md">
              <label className="flex flex-col gap-1">
                <Label>City</Label>
                <input name="city" required placeholder="e.g. Bangalore" className={inputCls} />
              </label>
              <label className="flex flex-col gap-1">
                <Label>Country</Label>
                <select name="country" className={inputCls}>
                  {countries.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <label className="flex cursor-pointer items-center gap-2 select-none">
                <input type="checkbox" defaultChecked className="accent-primary" />
                <span className="font-label-md text-label-md text-on-surface">Apply Initial Default Telematics Profile (v2.8-Standard)</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 select-none">
                <input type="checkbox" defaultChecked className="accent-primary" />
                <span className="font-label-md text-label-md text-on-surface">Queue Immediate OTA Handshake &amp; Ping Verification</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-space-sm border-t border-surface-container-high bg-surface-container-low p-space-lg">
          <button type="button" onClick={onClose} className="h-8 rounded-lg bg-surface-container px-4 font-label-md text-label-md text-on-surface transition-all hover:bg-surface-container-high">
            Cancel
          </button>
          <button
            type="submit"
            className="flex h-8 items-center gap-1.5 rounded-lg bg-primary px-5 font-label-md text-label-md text-on-primary shadow-sm transition-all hover:bg-primary-container"
          >
            <Icon name="cloud_upload" className="text-[17px]" />
            <span>Confirm &amp; Submit</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
