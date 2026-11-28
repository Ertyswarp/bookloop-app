import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import {
  deleteMyAccount,
  exportMyData,
  getMyProfile,
  updateMyProfile,
  type Profile,
} from "../services/profile";
import { useAuth } from "../context/useAuth";
import RatingBadge from "../components/RatingBadge";
import { getErrorMessage } from "../services/errorMessages";

export default function ProfilePage() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [privacyBusy, setPrivacyBusy] = useState(false);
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
        setProfile(profile);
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

      setProfile(profile);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleExport() {
    setPrivacyBusy(true);
    setError("");

    try {
      const data = await exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "bookloop-my-data.json";
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPrivacyBusy(false);
    }
  }

  async function handleDelete() {
    setPrivacyBusy(true);
    setError("");

    try {
      await deleteMyAccount();
      signOut();
      navigate("/", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setConfirmDelete(false);
    } finally {
      setPrivacyBusy(false);
    }
  }

  return (
    <main className="library-page">
      <h1>My Profile</h1>
      <p>Manage your contact information and privacy preferences.</p>

      {profile && (
        <p>
          {profile.name} · {profile.email} ·{" "}
          <RatingBadge rating={profile.ratingAvg} /> ·{" "}
          <Link to={`/users/${profile.id}`}>View my public profile</Link>
        </p>
      )}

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

      <section className="book-form-section privacy-section">
        <h2>My data (GDPR)</h2>
        <p>
          BookLoop only stores your name, email, city and, if you choose,
          your phone number. You can download all your data or delete
          your account at any time.
        </p>

        <div className="form-actions">
          <button
            type="button"
            disabled={privacyBusy}
            onClick={() => void handleExport()}
          >
            Download my data
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              className="danger-button"
              disabled={privacyBusy}
              onClick={() => setConfirmDelete(true)}
            >
              Delete my account
            </button>
          ) : (
            <>
              <button
                type="button"
                className="danger-button"
                disabled={privacyBusy}
                onClick={() => void handleDelete()}
              >
                {privacyBusy ? "Deleting..." : "Confirm deletion"}
              </button>
              <button
                type="button"
                disabled={privacyBusy}
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </button>
            </>
          )}
        </div>

        {confirmDelete && (
          <p role="alert">
            Your books will be hidden, pending requests closed and your
            personal data anonymised. This cannot be undone. Deletion is
            refused while a loan is accepted or ongoing.
          </p>
        )}
      </section>
    </main>
  );
}