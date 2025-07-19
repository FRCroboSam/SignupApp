// PhoneInputComponent.tsx
import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import PhoneInputRaw from 'react-native-phone-number-input';

const PhoneInput = PhoneInputRaw as any;

export interface PhoneInputRef {
  isValidNumber: () => boolean;
  getNumber: () => string;
}

interface Props {
  onChangeFormattedText?: (text: string) => void;
}

const PhoneInputComponent = forwardRef<PhoneInputRef, Props>(({ onChangeFormattedText }, ref) => {
  const phoneInput = useRef<any>(null);
  const [value, setValue] = useState('');

  useImperativeHandle(ref, () => ({
    isValidNumber: () => {
      if (!phoneInput.current) return false;
      return phoneInput.current?.isValidNumber(value);
    },
getNumber: () => {
  if (!phoneInput.current) return '';
  
  // If getPhoneNumberInstance exists, use it
  if (typeof phoneInput.current.getPhoneNumberInstance === 'function') {
    const phoneNumberInstance = phoneInput.current.getPhoneNumberInstance();
    if (phoneNumberInstance && typeof phoneNumberInstance.format === 'function') {
      // E.164 format includes country code like +14155551234
      return phoneNumberInstance.format('E.164');
    }
  }

  // fallback to getNumber().number or value
  const result = phoneInput.current.getNumber?.();
  return result?.number || value || '';
},

  }));

  return (
    <PhoneInput
      ref={phoneInput}
      defaultCode="US"
      layout="first"
      withShadow
      autoFocus={false}
      containerStyle={styles.container}
      textContainerStyle={styles.textContainer}
      value={value}
        onChangeFormattedText={(text: string) => {
        // console.log('PhoneInputComponent onChangeFormattedText:', text);
        setValue(text);
        if (onChangeFormattedText) {
            onChangeFormattedText(text);
        }
        }}
    />
  );
});


const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 70,
    borderRadius: 12,
    marginBottom: 16,
  },
  textContainer: {
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
  },
});

export default PhoneInputComponent;
