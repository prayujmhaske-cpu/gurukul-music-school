import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { Btn, Field, Screen, Txt } from '../components/ui';
import { useStore } from '../lib/store';

export default function ProfileEdit() {
  const { state, update } = useStore();
  const p = state.profile;
  const [name, setName] = useState(p.name);
  const [school, setSchool] = useState(p.school);
  const [motto, setMotto] = useState(p.motto);
  const [insta, setInsta] = useState(p.instagram);
  const [title, setTitle] = useState(p.title);
  const [lineage, setLineage] = useState(p.lineage);
  const [bio, setBio] = useState(p.bio);
  const [city, setCity] = useState(p.city);
  const [phone, setPhone] = useState(p.phone);
  const [email, setEmail] = useState(p.email);
  const [ach, setAch] = useState(p.achievements.join('\n'));

  return (
    <Screen title="Your profile" subtitle="Students see this on the Guru tab">
      <Field label="Name" value={name} onChangeText={setName} />
      <Field label="Gurukul name" value={school} onChangeText={setSchool} />
      <Field label="Motto" value={motto} onChangeText={setMotto} />
      <Field label="Instagram username" value={insta} onChangeText={setInsta} autoCapitalize="none" placeholder="without @" />
      <Field label="What you do" value={title} onChangeText={setTitle} placeholder="Singer, composer and guru" />
      <Field label="Lineage" value={lineage} onChangeText={setLineage} placeholder="Gharana, guru, family tradition" />
      <Field label="About you" value={bio} onChangeText={setBio} multiline />
      <Field label="Performances and awards" value={ach} onChangeText={setAch} multiline placeholder={'One per line, e.g.\nAlbum: …\nConcert at …'} hint="One per line. Shown as a list to students." />
      <Field label="City" value={city} onChangeText={setCity} />
      <Field label="Phone (for students)" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <Text style={Txt.muted}>Your photo can be added in the online version, along with your official logo.</Text>
      <Btn
        label="Save profile"
        icon="checkmark"
        onPress={() => {
          update((s) => ({
            ...s,
            profile: {
              ...s.profile,
              name: name.trim() || s.profile.name,
              school: school.trim() || s.profile.school,
              motto: motto.trim(),
              instagram: insta.trim().replace(/^@/, ''),
              title: title.trim(),
              lineage: lineage.trim(),
              bio: bio.trim(),
              city: city.trim(),
              phone: phone.trim(),
              email: email.trim(),
              achievements: ach.split('\n').map((x) => x.trim()).filter(Boolean),
            },
          }));
          router.back();
        }}
      />
    </Screen>
  );
}
