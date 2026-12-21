import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ImagePlus,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Tag,
  Trash2,
  Type,
} from 'lucide-react';
import FormField from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import {
  CATEGORY_DEPARTMENT_MAP,
  COMPLAINT_CATEGORIES,
} from '../constants/complaints';
import { classifyComplaint, createComplaint } from '../utils/api';
import { validateComplaintForm } from '../utils/validation';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MIN_AI_DESCRIPTION_LENGTH = 10;
const VOICE_LANGUAGES = [
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'en-IN', label: 'English' },
];
const VOICE_UNAVAILABLE_MESSAGE =
  'Voice input is not available, please type your complaint';
const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];

const INITIAL_FORM = {
  title: '',
  category: '',
  location: '',
  description: '',
};

function resolveCategory(rawCategory) {
  const trimmed = String(rawCategory || '').trim();
  if (!trimmed) return '';
  const match = COMPLAINT_CATEGORIES.find(
    (category) => category.toLowerCase() === trimmed.toLowerCase()
  );
  return match || 'Other';
}

function getSpeechRecognitionApi() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export default function SubmitComplaintPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageName, setImageName] = useState('');
  const [imageError, setImageError] = useState('');
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isClassifying, setIsClassifying] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiError, setAiError] = useState('');
  const [voiceLang, setVoiceLang] = useState('ta-IN');
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [isVoiceUnavailable, setIsVoiceUnavailable] = useState(
    () => !getSpeechRecognitionApi()
  );

  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const lastFinalIndexRef = useRef(-1);
  const interimTranscriptRef = useRef('');
  const intentionalStopRef = useRef(false);
  const voiceErroredRef = useRef(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!touched.description) return;
    const { errors: validationErrors } = validateComplaintForm({
      ...form,
      imageError,
    });
    setErrors((prev) =>
      prev.description === validationErrors.description
        ? prev
        : { ...prev, description: validationErrors.description }
    );
  }, [form, imageError, touched.description]);

  useEffect(() => {
    return () => {
      intentionalStopRef.current = true;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors if recognition has already stopped
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const canAutoFill =
    form.description.trim().length >= MIN_AI_DESCRIPTION_LENGTH &&
    !isClassifying &&
    !isSubmitting;

  function updateField(name, value) {
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    setSubmitError('');

    if (touched[name]) {
      const { errors: validationErrors } = validateComplaintForm({
        ...nextForm,
        imageError,
      });
      setErrors((prev) => ({ ...prev, [name]: validationErrors[name] }));
    }
  }

  function handleBlur(name) {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const { errors: validationErrors } = validateComplaintForm({
      ...form,
      imageError,
    });
    setErrors((prev) => ({ ...prev, [name]: validationErrors[name] }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const mimeType = String(file.type || '').toLowerCase();
    if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
      setImageError('Please upload a valid image file (JPG, JPEG, PNG, WEBP, or GIF).');
      setImageFile(null);
      setImagePreview('');
      setImageName('');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setImageError('Image must be 5 MB or smaller.');
      setImageFile(null);
      setImagePreview('');
      setImageName('');
      return;
    }

    setImageError('');
    setErrors((prev) => ({ ...prev, image: undefined }));
    setImageFile(file);
    setImageName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveImage() {
    setImageFile(null);
    setImagePreview('');
    setImageName('');
    setImageError('');
    setErrors((prev) => ({ ...prev, image: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function appendVoiceTranscript(transcript) {
    const cleanText = String(transcript || '').trim();
    if (!cleanText) return;

    setSubmitError('');
    setForm((prev) => {
      const existing = prev.description;
      const separator = !existing || /\s$/.test(existing) ? '' : ' ';
      return {
        ...prev,
        description: `${existing}${separator}${cleanText}`,
      };
    });
  }

  function handleStartListening() {
    if (isSubmitting || isListening || isVoiceUnavailable) return;

    const SpeechRecognitionApi = getSpeechRecognitionApi();
    if (!SpeechRecognitionApi) {
      setIsVoiceUnavailable(true);
      return;
    }

    if (recognitionRef.current) {
      intentionalStopRef.current = true;
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore stale instance cleanup
      }
      recognitionRef.current = null;
    }

    const recognition = new SpeechRecognitionApi();
    recognition.lang = voiceLang;
    recognition.continuous = true;
    recognition.interimResults = true;

    lastFinalIndexRef.current = -1;
    interimTranscriptRef.current = '';
    intentionalStopRef.current = false;
    voiceErroredRef.current = false;

    recognition.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (i <= lastFinalIndexRef.current) continue;
        const result = event.results[i];
        const transcript = result?.[0]?.transcript || '';

        if (result.isFinal) {
          lastFinalIndexRef.current = i;
          const trimmed = transcript.trim();
          if (trimmed) {
            finalChunk = finalChunk ? `${finalChunk} ${trimmed}` : trimmed;
          }
        } else {
          interimChunk = interimChunk
            ? `${interimChunk} ${transcript}`
            : transcript;
        }
      }

      const trimmedInterim = interimChunk.trim();
      interimTranscriptRef.current = trimmedInterim;
      setInterimText(trimmedInterim);

      if (finalChunk) {
        appendVoiceTranscript(finalChunk);
      }
    };

    recognition.onerror = (event) => {
      if (intentionalStopRef.current && event?.error === 'aborted') {
        return;
      }

      voiceErroredRef.current = true;
      interimTranscriptRef.current = '';
      setInterimText('');
      setIsListening(false);
      setIsVoiceUnavailable(true);

      try {
        recognition.abort();
      } catch {
        // Ignore abort errors after failure
      }
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
    };

    recognition.onend = () => {
      if (!voiceErroredRef.current && interimTranscriptRef.current) {
        appendVoiceTranscript(interimTranscriptRef.current);
      }
      interimTranscriptRef.current = '';
      setInterimText('');
      setIsListening(false);
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
    };

    recognitionRef.current = recognition;
    setInterimText('');
    setIsListening(true);

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setIsListening(false);
      setIsVoiceUnavailable(true);
    }
  }

  function handleStopListening() {
    if (!recognitionRef.current) {
      setIsListening(false);
      return;
    }

    intentionalStopRef.current = true;
    setIsListening(false);
    try {
      recognitionRef.current.stop();
    } catch {
      recognitionRef.current = null;
    }
  }

  async function handleAutoFill() {
    if (!canAutoFill) return;

    setIsClassifying(true);
    setAiError('');

    try {
      const result = await classifyComplaint(form.description);
      const suggestedTitle = String(result?.title || '').trim();
      const suggestedCategory = resolveCategory(result?.category);
      const suggestedDepartment =
        String(result?.department || '').trim() ||
        (suggestedCategory ? CATEGORY_DEPARTMENT_MAP[suggestedCategory] || '' : '');

      const nextForm = {
        ...form,
        ...(suggestedTitle ? { title: suggestedTitle } : {}),
        ...(suggestedCategory ? { category: suggestedCategory } : {}),
      };

      setForm(nextForm);
      setSubmitError('');

      const { errors: validationErrors } = validateComplaintForm({
        ...nextForm,
        imageError,
      });
      setErrors((prev) => ({
        ...prev,
        ...(suggestedTitle ? { title: validationErrors.title } : {}),
        ...(suggestedCategory ? { category: validationErrors.category } : {}),
      }));

      setAiSuggestion({
        department: suggestedDepartment,
        language: String(result?.language || '').trim(),
      });
    } catch {
      setAiSuggestion(null);
      setAiError('AI is unavailable, please fill the form manually');
    } finally {
      setIsClassifying(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    if (isListening) {
      handleStopListening();
    }

    setTouched({
      title: true,
      category: true,
      location: true,
      description: true,
    });

    const { errors: validationErrors, isValid } = validateComplaintForm({
      ...form,
      imageError,
    });
    setErrors(validationErrors);

    if (!isValid) {
      setSubmitError('Please fix the highlighted fields before submitting.');
      return;
    }

    if (user?.id == null) {
      setSubmitError('Unable to identify your user session. Please sign in again.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const created = await createComplaint({
        userId: user.id,
        title: form.title,
        description: form.description,
        category: form.category,
        location: form.location,
        imageFile,
      });

      navigate('/citizen/complaints', {
        state: { createdId: created.complaintCode || created.id },
      });
    } catch (error) {
      if (error.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...error.fieldErrors }));
      }
      setSubmitError(
        error.message || 'Unable to submit complaint. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <div className="dash-page-header">
        <div>
          <span className="badge badge-teal">Citizen Grievance</span>
          <h1 className="dash-page-title" style={{ marginTop: 10 }}>
            Submit a New Complaint
          </h1>
          <p className="dash-page-subtitle">
            Report a civic issue for municipal verification and department assignment.
          </p>
        </div>

        <Link to="/citizen/complaints" className="btn btn-outline btn-sm">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to My Complaints
        </Link>
      </div>

      <div className="card submit-card">
        {submitError && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
            <AlertCircle size={18} aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <div className="description-header">
              <label htmlFor="complaint-description" className="form-label">
                Detailed Description <span aria-hidden="true">*</span>
              </label>

              <div className="voice-controls">
                <div
                  className="voice-lang-toggle"
                  role="group"
                  aria-label="Voice input language"
                >
                  {VOICE_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      className={`voice-lang-btn ${
                        voiceLang === lang.code ? 'is-active' : ''
                      }`}
                      disabled={isListening || isSubmitting || isVoiceUnavailable}
                      aria-pressed={voiceLang === lang.code}
                      title={`${lang.label} (${lang.code})`}
                      onClick={() => setVoiceLang(lang.code)}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>

                {isListening ? (
                  <>
                    <span
                      className="voice-listening-pill"
                      role="status"
                      aria-live="polite"
                    >
                      <span className="voice-listening-dot" aria-hidden="true" />
                      Listening...
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm voice-stop-btn"
                      disabled={isSubmitting}
                      onClick={handleStopListening}
                    >
                      <Square size={13} aria-hidden="true" />
                      Stop
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm voice-mic-btn"
                    disabled={isSubmitting || isVoiceUnavailable}
                    onClick={handleStartListening}
                    aria-label="Start voice input"
                    title={
                      isVoiceUnavailable
                        ? VOICE_UNAVAILABLE_MESSAGE
                        : `Speak in ${
                            voiceLang === 'ta-IN'
                              ? 'Tamil (ta-IN)'
                              : 'English (en-IN)'
                          }`
                    }
                  >
                    <Mic size={15} aria-hidden="true" />
                    Speak
                  </button>
                )}
              </div>
            </div>
            <textarea
              id="complaint-description"
              name="description"
              value={form.description}
              disabled={isSubmitting}
              onChange={(e) => updateField('description', e.target.value)}
              onBlur={() => handleBlur('description')}
              placeholder="Describe the civic issue, severity, and how long it has persisted..."
              className={`form-textarea ${errors.description ? 'is-error' : ''}`}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description
                  ? 'complaint-description-error complaint-description-hint'
                  : 'complaint-description-hint'
              }
            />
            {isListening && interimText && (
              <div className="voice-interim-preview" aria-live="polite">
                Heard: {interimText}
              </div>
            )}
            {errors.description && (
              <span
                id="complaint-description-error"
                className="form-error"
                role="alert"
              >
                {errors.description}
              </span>
            )}

            <div className="ai-assist-bar">
              <span id="complaint-description-hint" className="form-hint">
                You can type in Tamil or English
              </span>

              <button
                type="button"
                className="btn btn-outline btn-sm ai-autofill-btn"
                disabled={!canAutoFill}
                onClick={handleAutoFill}
              >
                {isClassifying ? (
                  <>
                    <Loader2 size={15} className="spin" aria-hidden="true" />
                    Auto-filling...
                  </>
                ) : (
                  <>
                    <Sparkles size={15} aria-hidden="true" />
                    Auto-fill with AI
                  </>
                )}
              </button>
            </div>

            {isVoiceUnavailable && (
              <div className="ai-fallback-note" role="status">
                <MicOff size={16} aria-hidden="true" />
                <span>{VOICE_UNAVAILABLE_MESSAGE}</span>
              </div>
            )}

            {aiError && (
              <div className="ai-fallback-note" role="status">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{aiError}</span>
              </div>
            )}

            {aiSuggestion && (
              <div className="ai-suggestion-note" role="status">
                <span className="badge badge-teal ai-badge">
                  <Sparkles size={12} aria-hidden="true" />
                  AI suggested
                </span>
                {aiSuggestion.department && (
                  <span>
                    AI suggested department: <strong>{aiSuggestion.department}</strong>
                  </span>
                )}
              </div>
            )}
          </div>

          <FormField
            id="complaint-title"
            name="title"
            label="Complaint Title"
            value={form.title}
            disabled={isSubmitting}
            onChange={(e) => updateField('title', e.target.value)}
            onBlur={() => handleBlur('title')}
            placeholder="e.g., Broken streetlight near Main Square"
            error={errors.title}
            icon={Type}
            required
          />

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="complaint-category" className="form-label">
                Category <span aria-hidden="true">*</span>
              </label>
              <div className="input-wrapper">
                <Tag size={18} className="input-icon" aria-hidden="true" />
                <select
                  id="complaint-category"
                  name="category"
                  value={form.category}
                  disabled={isSubmitting}
                  onChange={(e) => updateField('category', e.target.value)}
                  onBlur={() => handleBlur('category')}
                  className={`form-select has-icon ${errors.category ? 'is-error' : ''}`}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={
                    errors.category ? 'complaint-category-error' : undefined
                  }
                >
                  <option value="">Select category</option>
                  {COMPLAINT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
              {errors.category && (
                <span
                  id="complaint-category-error"
                  className="form-error"
                  role="alert"
                >
                  {errors.category}
                </span>
              )}
            </div>

            <FormField
              id="complaint-location"
              name="location"
              label="Location / Landmark"
              value={form.location}
              disabled={isSubmitting}
              onChange={(e) => updateField('location', e.target.value)}
              onBlur={() => handleBlur('location')}
              placeholder="e.g., Ward 12 · Oak Street Corner"
              error={errors.location}
              icon={MapPin}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="complaint-image" className="form-label">
              Photo Evidence (Optional)
            </label>

            <label htmlFor="complaint-image" className="upload-dropzone">
              <ImagePlus size={24} color="var(--color-teal-600)" aria-hidden="true" />
              <span style={{ fontWeight: 600, color: 'var(--color-navy-900)' }}>
                Click to choose an image
              </span>
              <span className="form-hint">
                JPG, JPEG, PNG, WEBP, or GIF up to 5 MB
              </span>
              <input
                ref={fileInputRef}
                id="complaint-image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={isSubmitting}
                className="upload-input-hidden"
                onChange={handleImageChange}
              />
            </label>

            {(imageError || errors.image) && (
              <span className="form-error" role="alert">
                {imageError || errors.image}
              </span>
            )}

            {imagePreview && (
              <div className="upload-preview-box">
                <div className="upload-preview-left">
                  <img
                    src={imagePreview}
                    alt="Uploaded complaint evidence preview"
                    className="upload-preview-thumb"
                  />
                  <div style={{ minWidth: 0 }}>
                    <div className="upload-preview-name">{imageName}</div>
                    <div className="form-hint">Ready to upload with complaint</div>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={isSubmitting}
                  onClick={handleRemoveImage}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="hero-actions" style={{ marginTop: 6 }}>
            <button
              type="submit"
              className="btn btn-secondary btn-lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={17} className="spin" aria-hidden="true" />
                  Submitting Complaint...
                </>
              ) : (
                <>
                  <Send size={17} aria-hidden="true" />
                  Submit Complaint
                </>
              )}
            </button>
            <Link to="/citizen/dashboard" className="btn btn-outline btn-lg">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
