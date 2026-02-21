# Testing Guide - Voice Assistant

## Quick Test Scenarios

### Test 1: Mode Switching
1. Open voice-assistant.html
2. Click each mode button (4 total)
3. **Expected:** Active mode should highlight in green
4. **Expected:** Microphone button should show/hide appropriately
5. **Expected:** Text input should enable/disable based on mode

**Pass Criteria:** All modes switch smoothly with proper UI updates

---

### Test 2: Language Selection
1. Click each language pill (English, Telugu, Hindi, Tamil)
2. **Expected:** Active language highlights in green
3. **Expected:** Quick prompts update to selected language
4. **Expected:** Notification shows "Language changed to..."

**Pass Criteria:** All languages switch correctly

---

### Test 3: Speech-to-Speech Mode
1. Select "Speech ⇄ Speech" mode
2. Select a language
3. Click microphone button (green circle)
4. **Expected:** Button turns red, status shows "Listening..."
5. Speak: "What fertilizer should I use?"
6. **Expected:** Text appears in chat as user message
7. **Expected:** AI responds with text
8. **Expected:** Audio automatically plays

**Pass Criteria:** Complete voice interaction cycle works

---

### Test 4: Text-to-Text Mode
1. Select "Text ⇄ Text" mode
2. Type in input box: "Will it rain tomorrow?"
3. Press Enter or click Send
4. **Expected:** Message appears in chat
5. **Expected:** AI responds with text only (no audio)

**Pass Criteria:** Text conversation works without audio

---

### Test 5: Speech-to-Text Mode
1. Select "Speech → Text" mode
2. Click microphone button
3. Speak a question
4. **Expected:** User message transcribed correctly
5. **Expected:** AI response appears as text only

**Pass Criteria:** Voice input transcribed, no audio output

---

### Test 6: Text-to-Speech Mode
1. Select "Text → Speech" mode
2. Type a question
3. Send message
4. **Expected:** User message appears as text
5. **Expected:** AI response appears with audio playback

**Pass Criteria:** Text input with audio response

---

### Test 7: Quick Prompts
1. Click any quick prompt chip
2. **Expected:** Prompt added to chat
3. **Expected:** AI responds appropriately
4. **Expected:** Audio plays if in speech mode

**Pass Criteria:** Quick prompts work as shortcuts

---

### Test 8: Audio Playback Controls
1. After receiving AI response
2. Click "Play Response" button
3. **Expected:** Audio plays in selected language
4. **Expected:** Button shows active state

**Pass Criteria:** Manual audio playback works

---

### Test 9: Clear Chat
1. Have some conversation history
2. Click "Clear" button in chat header
3. **Expected:** Confirmation dialog appears
4. Click OK
5. **Expected:** All messages cleared except template messages

**Pass Criteria:** Chat history clears successfully

---

### Test 10: Multi-Language Voice Recognition

#### English Test:
- Mode: Speech-to-Speech
- Language: English
- Speak: "What is the current rice price?"
- **Expected:** Correct transcription and relevant response

#### Telugu Test:
- Mode: Speech-to-Speech
- Language: Telugu
- Speak: "నేను ఏ ఎరువు ఉపయోగించాలి?" (What fertilizer should I use?)
- **Expected:** Telugu transcription and response

#### Hindi Test:
- Mode: Speech-to-Speech
- Language: Hindi
- Speak: "आज मौसम कैसा है?" (How is the weather today?)
- **Expected:** Hindi transcription and response

#### Tamil Test:
- Mode: Speech-to-Speech
- Language: Tamil
- Speak: "இன்று அரிசி விலை என்ன?" (What is rice price today?)
- **Expected:** Tamil transcription and response

**Pass Criteria:** All languages recognized correctly

---

## Browser Compatibility Tests

### Chrome/Edge (Chromium)
✅ All features should work
- Test all 4 modes
- Test all 4 languages
- Test voice recognition accuracy
- Test audio synthesis quality

### Safari (macOS/iOS)
✅ Most features should work
- Voice recognition: ✅
- Audio synthesis: ✅
- Check voice quality in native languages

### Firefox
⚠️ Limited support expected
- Voice recognition: May have issues
- Test fallback behavior
- Ensure UI doesn't break

---

## Error Handling Tests

### Test E1: Microphone Blocked
1. Block microphone in browser settings
2. Click microphone button
3. **Expected:** Error message: "Microphone access denied"
4. **Expected:** Status shows error clearly

### Test E2: No Microphone
1. Disconnect/disable microphone
2. Try voice input
3. **Expected:** Error message: "No microphone found"

### Test E3: No Speech Detected
1. Click microphone
2. Stay silent for 10 seconds
3. **Expected:** "No speech detected. Please try again."

### Test E4: Network Error
1. Disconnect internet (for API calls)
2. Send a query
3. **Expected:** Fallback to mock response
4. **Expected:** Error notification

### Test E5: Invalid Language Code
1. Manually set invalid language in console
2. **Expected:** Falls back to English
3. **Expected:** No application crash

---

## Performance Tests

### Test P1: Response Time
- Send a query
- **Expected:** Response within 2-3 seconds
- Check network tab for API call timing

### Test P2: Memory Usage
1. Open browser DevTools → Performance
2. Have 20+ conversations
3. Check memory consumption
4. **Expected:** No memory leaks
5. **Expected:** Smooth scrolling in chat

### Test P3: Multiple Rapid Inputs
1. Click microphone repeatedly
2. **Expected:** Handles gracefully without crash
3. **Expected:** Proper state management

### Test P4: Long Conversation
1. Send 50+ messages
2. **Expected:** Chat remains responsive
3. **Expected:** Older messages properly stored
4. **Expected:** Scroll works smoothly

---

## Mobile Responsiveness Tests

### Test M1: Mobile View (< 768px)
1. Open in mobile device or use DevTools device mode
2. Check layout:
   - Mode buttons: 2x2 grid
   - Microphone: Scaled appropriately
   - Chat messages: Proper width
   - Input: Full width
3. **Expected:** Everything readable and accessible

### Test M2: Tablet View (768px - 1200px)
1. Test in tablet viewport
2. **Expected:** Single column layout
3. **Expected:** All features accessible

### Test M3: Touch Interactions
1. Test on actual mobile device
2. Tap microphone button
3. Tap mode buttons
4. Scroll chat
5. **Expected:** All touch targets large enough
6. **Expected:** No accidental clicks

---

## Accessibility Tests

### Test A1: Keyboard Navigation
1. Use Tab key to navigate
2. **Expected:** Can reach all interactive elements
3. **Expected:** Visual focus indicators visible

### Test A2: Screen Reader
1. Enable screen reader (VoiceOver/NVDA)
2. Navigate the interface
3. **Expected:** All buttons announced clearly
4. **Expected:** Chat messages readable

### Test A3: Color Contrast
1. Check text readability on dark background
2. **Expected:** All text meets WCAG AA standards
3. Use browser contrast tools to verify

---

## Integration Tests

### Test I1: Backend API Connection
1. Start backend server
2. Open browser console
3. Send a query
4. Check Network tab
5. **Expected:** POST to /api/voice/query returns 200
6. **Expected:** Response JSON contains "success: true"

### Test I2: Context Awareness
1. Send: "What fertilizer should I use?"
2. Wait for response
3. Send: "How much does it cost?"
4. **Expected:** AI understands "it" refers to fertilizer
5. Check that context is sent in API call

### Test I3: History Persistence
1. Have a conversation
2. Refresh page
3. **Expected:** History preserved in localStorage
4. **Expected:** Can continue conversation

---

## Edge Cases

### Test EC1: Very Long Input
1. Type 500+ character message
2. Send
3. **Expected:** Handles gracefully
4. **Expected:** Response appropriate

### Test EC2: Special Characters
1. Input: "What's the N-P-K ratio? 4:2:1?"
2. **Expected:** Transcribes correctly
3. **Expected:** Response makes sense

### Test EC3: Mixed Language Input
1. Language: English
2. Speak with some Telugu words
3. **Expected:** Transcribes what it can
4. **Expected:** Response in selected language

### Test EC4: Rapid Mode Switching
1. Quickly switch between all 4 modes
2. **Expected:** No UI glitches
3. **Expected:** Correct mode always active

### Test EC5: Simultaneous Actions
1. Click microphone while typing
2. **Expected:** Handles gracefully
3. **Expected:** Clear indication of active input method

---

## Security Tests

### Test S1: XSS Prevention
1. Input: `<script>alert('XSS')</script>`
2. **Expected:** Displayed as text, not executed

### Test S2: API Authentication
1. Check if API requires token
2. Try calling API without token
3. **Expected:** Proper error handling

---

## Regression Tests

After any code changes, verify:
- [ ] All 4 modes still work
- [ ] All 4 languages still work
- [ ] Microphone button responds
- [ ] Chat messages display correctly
- [ ] Audio playback works
- [ ] Quick prompts work
- [ ] Clear chat works
- [ ] No console errors
- [ ] Responsive design intact
- [ ] API calls successful

---

## Test Checklist Summary

### Critical Features ✅
- [ ] Speech-to-Speech mode
- [ ] Text-to-Text mode
- [ ] Speech-to-Text mode
- [ ] Text-to-Speech mode
- [ ] English language
- [ ] Telugu language
- [ ] Hindi language
- [ ] Tamil language
- [ ] Voice recognition accuracy
- [ ] Audio synthesis quality

### UI/UX ✅
- [ ] Mode selector visual feedback
- [ ] Language pills interaction
- [ ] Microphone animation
- [ ] Chat message display
- [ ] Scroll behavior
- [ ] Loading states
- [ ] Error messages
- [ ] Notifications

### Responsive Design ✅
- [ ] Desktop (> 1200px)
- [ ] Tablet (768-1200px)
- [ ] Mobile (< 768px)
- [ ] Touch interactions

### Browser Support ✅
- [ ] Chrome/Edge
- [ ] Safari
- [ ] Firefox (partial)

### Performance ✅
- [ ] Response time < 3s
- [ ] No memory leaks
- [ ] Smooth animations
- [ ] Efficient API calls

---

## Reporting Issues

When reporting bugs, include:
```
Browser: Chrome 120
OS: Windows 11
Mode: Speech-to-Speech
Language: Telugu
Issue: Voice not recognized
Steps to Reproduce:
1. Select Speech-to-Speech mode
2. Select Telugu language
3. Click microphone
4. Speak "నేను ఏ ఎరువు ఉపయోగించాలి?"
Expected: Transcription appears
Actual: No response, shows error
Console Errors: [paste errors here]
```

---

## Success Metrics

### Good Performance:
- ✅ Voice recognition accuracy > 85%
- ✅ Response time < 3 seconds
- ✅ Zero critical errors
- ✅ Smooth animations (60fps)
- ✅ Works on 3+ browsers

### Excellent Performance:
- 🌟 Voice recognition accuracy > 95%
- 🌟 Response time < 2 seconds
- 🌟 Zero errors (critical or minor)
- 🌟 Buttery smooth animations
- 🌟 Works on all major browsers

---

**Test Report Date:** ___________
**Tester Name:** ___________
**Overall Status:** ☐ Pass ☐ Fail ☐ Needs Work
**Notes:** ________________________________
