import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import { ContractorAvatar, NeighborAvatar } from '@/components/Avatar';
import { Bubble } from '@/components/Bubble';
import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { Logo } from '@/components/Logo';
import { RatingIcon } from '@/components/RatingIcon';
import { Screen } from '@/components/Screen';
import { TopBar } from '@/components/TopBar';
import { colors } from '@/lib/theme';

const styleOf = (element: { props: { style?: unknown } }) =>
  StyleSheet.flatten(element.props.style as object) as Record<string, unknown>;

describe('Button', () => {
  test.each([
    ['primary', colors.green, colors.white],
    ['ghost', colors.surface, colors.green],
    ['amber', colors.amber, colors.text],
    ['light', 'transparent', colors.white],
  ] as const)('%s uses its colors and is tall enough to tap', async (variant, fill, text) => {
    await render(<Button label="Go" variant={variant} onPress={jest.fn()} />);
    const box = styleOf(screen.getByRole('button', { name: 'Go' }));
    expect(box).toMatchObject({ backgroundColor: fill, minHeight: 50 });
    expect(screen.getByText('Go')).toHaveStyle({ color: text });
  });

  test('pressing it runs the action', async () => {
    const onPress = jest.fn();
    await render(<Button label="Go" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Go' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  test.each([{ disabled: true }, { busy: true }])('%j blocks presses', async (props) => {
    const onPress = jest.fn();
    await render(<Button label="Go" onPress={onPress} {...props} />);
    const button = screen.getByRole('button', { name: 'Go' });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
  });
});

describe('Bubble', () => {
  test.each([
    ['neighbor', { backgroundColor: colors.surface, borderBottomLeftRadius: 4 }],
    ['contractor', { backgroundColor: colors.amberTint, borderBottomRightRadius: 4 }],
  ] as const)('%s has its own color and corner', async (from, expected) => {
    const { toJSON } = await render(
      <Bubble from={from} title="Title">
        Words
      </Bubble>,
    );
    expect(styleOf(toJSON() as never)).toMatchObject({ borderRadius: 18, ...expected });
    expect(screen.getByText('Title')).toBeOnTheScreen();
    expect(screen.getByText('Words')).toBeOnTheScreen();
  });

  test('it can hold other elements and be announced', async () => {
    const { toJSON } = await render(
      <Bubble announce>
        <Text>Inside</Text>
      </Bubble>,
    );
    expect(screen.getByText('Inside')).toBeOnTheScreen();
    expect((toJSON() as { props: object }).props).toMatchObject({
      accessibilityLiveRegion: 'polite',
    });
  });
});

describe('TopBar', () => {
  test('Back is a full-size target and works', async () => {
    const onBack = jest.fn();
    await render(<TopBar onBack={onBack} />);
    const back = screen.getByRole('button', { name: 'Back' });
    expect(styleOf(back)).toMatchObject({ minHeight: 44, minWidth: 44 });
    await fireEvent.press(back);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  test('a title replaces Back, and the brand is always shown', async () => {
    await render(<TopBar title="Maple Hollow" />);
    expect(screen.getByText('Maple Hollow')).toBeOnTheScreen();
    expect(screen.getByText('Porchlight')).toBeOnTheScreen();
    expect(screen.queryByRole('button')).not.toBeOnTheScreen();
  });
});

describe('artwork', () => {
  test.each([
    ['Porchlight logo', <Logo key="light" size={34} />],
    ['Porchlight logo', <Logo key="green" size={150} on="green" />],
    ['Neighbor', <NeighborAvatar key="n" />],
    ['Contractor', <ContractorAvatar key="c" />],
    ['Thumbs up', <RatingIcon key="p" tone="positive" />],
    ['Mixed', <RatingIcon key="m" tone="mixed" />],
    ['Thumbs down', <RatingIcon key="d" tone="negative" />],
  ])('%s is described to screen readers', async (name, element) => {
    await render(element);
    expect(screen.getByRole('image', { name })).toBeOnTheScreen();
  });

  test('a decorative logo is skipped by screen readers', async () => {
    await render(<Logo size={34} decorative />);
    expect(screen.queryByRole('image')).not.toBeOnTheScreen();
  });
});

test('a field is found by its label and reports typing', async () => {
  const onChangeText = jest.fn();
  await render(<Field label="Details" multiline onChangeText={onChangeText} />);
  const input = screen.getByLabelText('Details');
  await fireEvent.changeText(input, 'Late');
  expect(onChangeText).toHaveBeenCalledWith('Late');
  expect(styleOf(input)).toMatchObject({ minHeight: 110 });
});

test('a screen shows its content', async () => {
  await render(
    <Screen>
      <Text>Hello</Text>
    </Screen>,
  );
  expect(screen.getByText('Hello')).toBeOnTheScreen();
});
