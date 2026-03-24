import React from 'react';
import { TextInput, StyleSheet, KeyboardTypeOptions } from 'react-native';
import { useTheme } from '../Context/ThemeContext';

type prop = {
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    secureTextEntry?: boolean;
    onFocus?: () => void;
    editable?: boolean;
    multiline?: boolean;
    keyboardType?: KeyboardTypeOptions;
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
    maxLength?: number;
    numberOfLines?: number;
    textAlignVertical?: 'auto' | 'top' | 'bottom' | 'center';
    returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
    onSubmitEditing?: () => void;
    blurOnSubmit?: boolean;
    placeholderTextColor?: string;
}

const InputText: React.FC<prop> = ({ 
  value, 
  onChangeText, 
  placeholder,
  secureTextEntry = false,
  onFocus,
  editable = true,
  multiline = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  maxLength = undefined,
  numberOfLines = 1,
  textAlignVertical = 'center',
  returnKeyType = 'done',
  onSubmitEditing = undefined,
  blurOnSubmit = true,
  placeholderTextColor,
}) => {
  const { theme, isDark } = useTheme();

  return (
    <TextInput
      style={[
        styles.input,
        { 
          color: theme.text, 
          borderColor: theme.border, 
          backgroundColor: isDark ? theme.surface : '#FFFFFF' 
        },
        multiline && styles.multilineInput,
      ]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={placeholderTextColor || (isDark ? '#666' : '#AAA')}
      secureTextEntry={secureTextEntry}
      onFocus={onFocus}
      editable={editable}
      multiline={multiline}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      maxLength={maxLength}
      numberOfLines={numberOfLines}
      textAlignVertical={textAlignVertical}
      returnKeyType={returnKeyType}
      onSubmitEditing={onSubmitEditing}
      blurOnSubmit={blurOnSubmit}
    />
  );
};

const styles = StyleSheet.create({
  input: {
    height: 50,
    width: '100%', // Fixed from 85% to be more flexible within containers
    borderWidth: 1,
    marginBottom: 16,
    paddingHorizontal: 15,
    borderRadius: 12, // More premium rounded corners
    fontSize: 16,
  },
  multilineInput: {
    height: 100,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
});

export default InputText;
