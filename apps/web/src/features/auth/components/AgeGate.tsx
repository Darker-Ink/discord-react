import { Button, Heading, LinkExternalSmallIcon, Text } from 'discord-mana';
import styles from './AgeGate.module.css';
import { AuthBox } from './AuthBox';

const HELP_URL = 'https://support.discord.com/hc/articles/360040724612';

export const AgeGate = () => (
  <AuthBox>
    <Heading className={styles.title} variant="heading-xl/semibold" color="text-strong">
      Unable to register
    </Heading>

    <Text className={styles.description} variant="body-md/normal" color="text-default">
      You must meet the minimum age requirement in your country to use Discord. View our help article to learn more.
    </Text>

    <Button
      text="Learn More"
      icon={LinkExternalSmallIcon}
      iconPosition="end"
      onClick={() => window.open(HELP_URL, '_blank', 'noopener')}
    />
  </AuthBox>
);
