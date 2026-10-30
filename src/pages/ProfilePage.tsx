import { useEffect, useState, type FormEvent } from "react";
import { getMyProfile, updateMyProfile } from "../services/profile";
import { getErrorMessage } from "../services/errorMessages";

export default function ProfilePage() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [location, setLocation] = useState("");
  const [sharePhone, setSharePhone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    getMyProfile()
      .then((profile) => {
        if (!active) return;
        setPhoneNumber(profile.phoneNumber ?? "");
        setSharePhone(profile.sharePhoneWithLoans);
        setLocation(profile.location ?? "");
      })
      .catch((err: unknown) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const profile = await updateMyProfile({
        phoneNumber: phoneNumber.trim() || null,
        sharePhoneWithLoans: sharePhone,
        location: location.trim() || null,
      });

      setPhoneNumber(profile.phoneNumber ?? "");
      setSharePhone(profile.sharePhoneWithLoans);
      setLocation(profile.location ?? "");

      setSuccess("Profile updated successfully.");

      setPhoneNumber(profile.phoneNumber ?? "");
      setSharePhone(profile.sharePhoneWithLoans);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="library-page">
      <h1>My Profile</h1>
      <p>Manage your contact information and privacy preferences.</p>

      {error && <p role="alert">{error}</p>}
      {success && <p role="status">{success}</p>}

      {loading ? (
        <p>Loading your profile...</p>
      ) : (
        <form onSubmit={handleSubmit} className="book-form-section">
          <div>
            <label htmlFor="location">City (optional)</label>

            <input
              id="location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="e.g. Paris"
              maxLength={100}
              minLength={2}
              autoComplete="address-level2"
            />

            <p>
              Enter your city only, not your full address.
              Your city may be shown in public book listings
              to help other users find books nearby.
            </p>
          </div>

          <div>
            <label htmlFor="phone-number">Phone number (optional)</label>
            <input
              id="phone-number"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+33612345678"
              pattern="\+[1-9][0-9]{7,14}"
              autoComplete="tel"
            />
            <p>Use international format, for example +33612345678.</p>
          </div>

          <div>
            <label>
              <input
                type="checkbox"
                checked={sharePhone}
                onChange={(e) => setSharePhone(e.target.checked)}
              />
              {" "}Allow sharing my phone number with users involved
              in an accepted or ongoing loan.
            </label>
            <p>
              Your phone number will not appear in the public catalog.
              You can disable sharing at any time.
            </p>
          </div>

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}
    </main>
  );
}