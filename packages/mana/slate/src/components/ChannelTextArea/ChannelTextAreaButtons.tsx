import {
  memo,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import clsx from 'clsx';
import type { AnimationItem, LottiePlayer } from 'lottie-web';
import { animated, useSpring } from '@react-spring/web';
import {
  AccessibilityPreferencesContext,
  Clickable,
  Popout,
  Tooltip,
  useRenderWindow,
  useTransition,
} from '@discord-mana/components';
import { PlusLargeIcon, SendMessageIcon } from '@discord-mana/icons';
import type { ChatInputType } from '../../chatInputTypes';
import { ApplicationCommandOptionType } from '../../core/applicationCommands';
import { useEditorContext } from '../../core/context';
import { useChatInputI18n } from '../../i18n/chatInputI18n';
import { ExpressionPicker, MIN_EXPRESSION_PICKER_WIDTH, type ExpressionPickerView } from './ExpressionPicker';
import attachStyles from './AttachButton.module.css';
import buttonStyles from './ChannelTextAreaButton.module.css';
import styles from './ChannelTextArea.module.css';
import emojiStyles from './EmojiButton.module.css';
import giftStyles from './GiftButton.module.css';
import appLauncherStyles from './AppLauncherButton.module.css';
import lottieStyles from './LottieIcon.module.css';
import sendStyles from './sendButton.module.css';

const noSubscribe = () => () => {};
const noVersion = () => 0;

/** The class the client's expression picker positions against. */
const EXPRESSION_PICKER_BUTTON = 'expression-picker-chat-input-button';
const APP_LAUNCHER_ENTRYPOINT = 'app-launcher-entrypoint';

export interface LottieMarker {
  name: string;
  start: number;
  duration: number;
}

const HOVER_MARKERS: Record<string, LottieMarker> = {
  click: { name: 'click', start: 0, duration: 66 },
  hover: { name: 'hover', start: 90, duration: 40 },
};

let lottiePromise: Promise<LottiePlayer> | null = null;
const loadLottie = () => (lottiePromise ??= import('lottie-web').then((module) => module.default));

/** Lottie animation data, or a function that loads it. */
export type LottieAnimationData = object | (() => Promise<object>);

// The buttons' animations are large, so they load with lottie-web.
const loadAnimations = () => import('@discord-mana/icons/lottie');
const appsAnimation = () => loadAnimations().then((module) => module.APP_LAUNCHER_ANIMATION);
const gifAnimation = () => loadAnimations().then((module) => module.GIF_BUTTON_ANIMATION);
const giftAnimation = () => loadAnimations().then((module) => module.GIFT_BUTTON_ANIMATION);
const stickerAnimation = () => loadAnimations().then((module) => module.STICKER_BUTTON_ANIMATION);

export interface LottieIconHandle {
  play: (marker: string) => void;
  stopIfPlaying: (marker: string) => void;
}

/** An icon drawn by a Lottie animation that plays a segment on hover or click (`refresh_sm`, 20px). */
export const LottieIcon = ({
  ref,
  animationData,
  markers,
  initialMarker,
  size = 20,
  className,
}: {
  ref?: Ref<LottieIconHandle>;
  animationData: LottieAnimationData;
  markers: Record<string, LottieMarker>;
  /** Rests on this segment's first frame until something plays. Only read when it loads. */
  initialMarker?: string;
  size?: number;
  className?: string;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<AnimationItem | null>(null);
  const currentRef = useRef<string | null>(null);
  const [initialName] = useState(initialMarker);
  const reducedMotion = useContext(AccessibilityPreferencesContext).reducedMotion.enabled;
  useImperativeHandle(
    ref,
    () => ({
      play(marker) {
        const animation = animationRef.current;
        if (animation == null) return;
        currentRef.current = marker;
        const { start, duration } = markers[marker];
        if (reducedMotion) {
          animation.resetSegments(true);
          animation.setSegment(start + duration, start + duration);
          animation.stop();
        } else {
          animation.setLoop(false);
          animation.resetSegments(true);
          animation.playSegments([start, start + duration], true);
        }
      },
      stopIfPlaying(marker) {
        const animation = animationRef.current;
        if (animation == null || reducedMotion || currentRef.current !== marker) return;
        const { start } = markers[marker];
        animation.resetSegments(true);
        animation.setSegment(start, start);
        animation.stop();
      },
    }),
    [markers, reducedMotion],
  );
  useEffect(() => {
    const container = containerRef.current;
    if (container == null) return;
    const names = Object.values(markers);
    const initial = initialName != null ? markers[initialName] : names.length === 1 ? names[0] : undefined;
    let canceled = false;
    // Loaded on demand: lottie-web touches `document` as soon as it's imported, which breaks server rendering.
    const data = typeof animationData === 'function' ? animationData() : Promise.resolve(animationData);
    void Promise.all([loadLottie(), data]).then(([lottie, animation]) => {
      if (canceled) return;
      animationRef.current = lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        animationData: structuredClone(animation),
        initialSegment: initial != null ? [initial.start, initial.start + initial.duration] : undefined,
      });
    });
    return () => {
      canceled = true;
      animationRef.current?.destroy();
      animationRef.current = null;
    };
  }, [animationData, markers, initialName]);
  return (
    <div
      ref={containerRef}
      className={clsx(lottieStyles.lottieIcon, lottieStyles.lottieIconColors, className)}
      style={
        { '--__lottieIconColor': 'currentColor', display: 'flex', width: size, height: size } as React.CSSProperties
      }
    />
  );
};

LottieIcon.displayName = 'LottieIcon';

const APP_LAUNCHER_MARKERS: Record<string, LottieMarker> = {
  hover: { name: 'hover', start: 0, duration: 59 },
  click: { name: 'click', start: 68, duration: 26 },
};

// The expression picker's id, which the picker buttons point `aria-controls` at.
let pickerCount = 0;
const usePickerId = () => {
  const [id] = useState(() => `uid_${++pickerCount}`);
  return id;
};

const useLottieButton = (animationData: LottieAnimationData, markers: Record<string, LottieMarker> = HOVER_MARKERS) => {
  const ref = useRef<LottieIconHandle>(null);
  const Component = useCallback(
    () => <LottieIcon ref={ref} animationData={animationData} markers={markers} />,
    [animationData, markers],
  );
  return {
    Component,
    events: {
      onMouseEnter: () => ref.current?.play('hover'),
      onMouseLeave: () => ref.current?.stopIfPlaying('hover'),
    },
    play: () => ref.current?.play('click'),
  };
};

const ICON_TRANSITION = {
  config: { friction: 26, tension: 700, mass: 1 },
  initial: { scale: 1, opacity: 1 },
  from: { scale: 0.6, opacity: 0 },
  enter: { scale: 1, opacity: 1 },
  leave: { scale: 0.6, opacity: 0 },
};

export interface ChannelTextAreaButtonProps {
  ref?: Ref<HTMLElement>;
  className?: string;
  childClassName?: string;
  disabled?: boolean;
  isActive?: boolean;
  noHover?: boolean;
  pulse?: boolean;
  children?: ReactNode;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  onDoubleClick?: (event: React.MouseEvent<HTMLElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  'aria-label'?: string;
  'aria-expanded'?: boolean;
  'aria-haspopup'?: React.AriaAttributes['aria-haspopup'];
  'aria-controls'?: string;
  'aria-keyshortcuts'?: string;
}

/** A chat bar button (GIF, sticker, gift, send): a clickable whose icon scales in. */
export const ChannelTextAreaButton = memo(
  ({
    ref,
    className,
    childClassName,
    disabled = false,
    isActive,
    noHover,
    pulse,
    children,
    onClick,
    onDoubleClick,
    onMouseEnter,
    onMouseLeave,
    'aria-label': ariaLabel,
    'aria-expanded': ariaExpanded,
    'aria-haspopup': ariaHasPopup,
    'aria-controls': ariaControls,
    'aria-keyshortcuts': ariaKeyShortcuts,
    // Only the listed props reach the element (a wrapping tooltip's aria-describedby doesn't, like the client).
  }: ChannelTextAreaButtonProps & Record<string, unknown>) => {
    const transition = useTransition(children != null, {
      ...ICON_TRANSITION,
      keys: (shown: boolean) => (shown ? 'children' : 'icon'),
    });
    return (
      <Clickable
        innerRef={ref}
        aria-label={ariaLabel}
        aria-expanded={ariaExpanded}
        aria-haspopup={ariaHasPopup}
        aria-controls={ariaControls}
        aria-keyshortcuts={ariaKeyShortcuts}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        className={clsx(className, buttonStyles.button, {
          [buttonStyles.active]: isActive,
          [buttonStyles.noHover]: noHover,
          [buttonStyles.pulseButton]: pulse,
          [buttonStyles.disabled]: disabled,
        })}
        onClick={disabled ? undefined : onClick}
        onDoubleClick={disabled ? undefined : onDoubleClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        focusProps={{ offset: { top: 4, bottom: 4 } }}
      >
        {transition((style, shown, { key }) =>
          shown ? (
            <animated.div key={key} style={style} className={clsx(buttonStyles.buttonWrapper, childClassName)}>
              {children}
            </animated.div>
          ) : null,
        )}
      </Clickable>
    );
  },
);

ChannelTextAreaButton.displayName = 'ChannelTextAreaButton';

const SPRITE_COUNT = 77;

/** The emoji picker button: a grayscale emoji face that turns into a random colored one on hover. */
export const EmojiButton = ({
  ref,
  className,
  active,
  onClick,
  onMouseDown,
  'aria-label': ariaLabel,
  'aria-controls': ariaControls,
  focusProps = { offset: { top: 4, bottom: 4, left: -4, right: -4 } },
  spriteSize = 18,
  children,
}: {
  ref?: Ref<HTMLElement>;
  className?: string;
  active?: boolean;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  onMouseDown?: () => void;
  'aria-label'?: string;
  'aria-controls'?: string;
  spriteSize?: number;
  /** Shown in place of the face, like the emoji that was picked. */
  children?: ReactNode;
  focusProps?: ComponentProps<typeof Clickable>['focusProps'];
}) => {
  const text = useChatInputI18n();
  const [hovered, setHovered] = useState(false);
  const [sprite, setSprite] = useState(50);
  const reducedMotion = useContext(AccessibilityPreferencesContext).reducedMotion.enabled;
  const highlighted = hovered || active === true;
  const enter = useCallback(() => {
    if (highlighted) return;
    setHovered(true);
    setSprite(Math.floor(SPRITE_COUNT * Math.random()));
  }, [highlighted]);
  const { value } = useSpring({ value: highlighted ? 1 : 0, config: { tension: 800, friction: 24 } });
  const spriteStyle = {
    '--custom-emoji-sprite-size': `${spriteSize}px`,
    '--custom-emoji-sprite-row': Math.floor(sprite / 20),
    '--custom-emoji-sprite-col': sprite % 20,
  } as React.CSSProperties;
  return (
    <Clickable
      innerRef={ref}
      className={clsx(highlighted ? emojiStyles.emojiButtonHovered : emojiStyles.emojiButtonNormal, className)}
      aria-expanded={active}
      onMouseEnter={enter}
      onMouseOver={enter}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      onMouseDown={onMouseDown}
      aria-label={ariaLabel ?? text.CHAT_INPUT_BUTTON_INSERT_EMOJI}
      aria-controls={ariaControls}
      tabIndex={0}
      focusProps={focusProps}
    >
      {children ?? (
        <animated.div
          className={emojiStyles.spriteContainer}
          style={{ ...spriteStyle, transform: value.to([0, 1], [1, 1.14]).to((scale) => `scale(${scale})`) }}
        >
          <div
            className={clsx(
              emojiStyles.sprite,
              emojiStyles.spriteColored,
              highlighted ? emojiStyles.active : emojiStyles.inactive,
            )}
          />
          <div
            className={clsx(
              emojiStyles.sprite,
              emojiStyles.spriteGreyscale,
              highlighted ? emojiStyles.inactive : emojiStyles.active,
              {
                [emojiStyles.reducedMotion]: reducedMotion,
              },
            )}
          />
        </animated.div>
      )}
    </Clickable>
  );
};

EmojiButton.displayName = 'EmojiButton';

/** The "+" button left of the input (the client opens its upload and app menu from it). */
export const AttachButton = ({
  className,
  onClick,
  disabled,
  ref,
  'aria-label': ariaLabel,
  'aria-expanded': ariaExpanded = false,
}: {
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
  ref?: Ref<HTMLElement>;
  'aria-label'?: string;
  'aria-expanded'?: boolean;
}) => {
  const text = useChatInputI18n();
  return (
    <>
      <div className={attachStyles.attachWrapper}>
        <ChannelTextAreaButton
          className={clsx(attachStyles.attachButton, className)}
          childClassName={attachStyles.attachButtonInner}
          ref={ref}
          isActive={false}
          disabled={disabled}
          aria-label={ariaLabel ?? text.CHAT_ATTACH_PLUS_BUTTON_A11Y_LABEL}
          aria-expanded={ariaExpanded}
          aria-haspopup="menu"
          onClick={onClick}
        >
          <PlusLargeIcon size="refresh_sm" color="currentColor" colorClass={attachStyles.attachButtonPlus} />
        </ChannelTextAreaButton>
      </div>
    </>
  );
};

AttachButton.displayName = 'AttachButton';

const LottieButton = ({
  animationData,
  label,
  tooltip,
  className,
  isActive,
  onClick,
}: {
  animationData: LottieAnimationData;
  label: string;
  /** The GIF button carries a tooltip that only shows after a GIF is favorited. */
  tooltip?: string;
  className?: string;
  /** Its picker is open. */
  isActive: boolean;
  onClick: () => void;
}) => {
  const { Component, events, play } = useLottieButton(animationData);
  const pickerId = usePickerId();
  const button = (
    <div className={clsx(EXPRESSION_PICKER_BUTTON, styles.buttonContainer)}>
      <ChannelTextAreaButton
        className={clsx(styles.button, className)}
        {...events}
        onClick={() => {
          onClick();
          play();
        }}
        isActive={isActive}
        aria-label={label}
        aria-expanded={isActive}
        aria-haspopup="dialog"
        aria-controls={pickerId}
      >
        <Component />
      </ChannelTextAreaButton>
    </div>
  );
  return tooltip != null ? (
    <Tooltip text={tooltip} shouldShow={false}>
      {button}
    </Tooltip>
  ) : (
    button
  );
};

LottieButton.displayName = 'LottieButton';

/** The Nitro gift button (the generic gift icon; seasonal gift promotions aren't modeled). */
const GiftButton = ({ onClick }: { onClick?: () => void }) => {
  const text = useChatInputI18n();
  const [hovered, setHovered] = useState(false);
  const { Component, events, play } = useLottieButton(giftAnimation);
  return (
    <div
      className={clsx(giftStyles.container, { [giftStyles.containerHovered]: hovered })}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Tooltip text={text.PREMIUM_GIFT_BUTTON_TOOLTIP}>
        <ChannelTextAreaButton
          className={styles.button}
          isActive={false}
          aria-label={text.PREMIUM_GIFT_BUTTON_LABEL}
          aria-haspopup="dialog"
          onClick={() => {
            onClick?.();
            play();
          }}
          {...events}
        >
          <Component />
        </ChannelTextAreaButton>
      </Tooltip>
    </div>
  );
};

GiftButton.displayName = 'GiftButton';

/** What's inside the expression picker. `width` is in pixels. */
export type RenderPicker = (picker: { closePicker: () => void; width: number }) => ReactNode;

export interface ExpressionPickerHandle {
  /** Opens the picker, goes to another tab of it, or closes it when the tab is open. */
  toggle: (view: ExpressionPickerView) => void;
}

export interface ChannelTextAreaButtonsProps {
  type: ChatInputType;
  disabled?: boolean;
  /** The text is empty (the send button is disabled then). */
  isEmpty?: boolean;
  onSubmit?: () => void;
  renderEmojiPicker: RenderPicker;
  /** Left out, there's no button and no tab for it. */
  renderGifPicker?: RenderPicker;
  renderStickerPicker?: RenderPicker;
  /** The picker closed because something was picked. */
  onPicked?: () => void;
  /** Opens the picker from outside. */
  pickerRef?: Ref<ExpressionPickerHandle>;
  /** How wide the user made the picker, in pixels. It never gets wider than the input. */
  pickerWidth?: number;
  onPickerWidthChange?: (width: number) => void;
  /** What the picker lines up with, inside of the input. */
  pickerAnchorRef: RefObject<HTMLElement | null>;
  onGiftClick?: () => void;
  /** The gift button shows for chats with users who can receive Nitro (the client checks the recipient). */
  showGiftButton?: boolean;
  showGifButton?: boolean;
  showStickerButton?: boolean;
  showEmojiButton?: boolean;
  /** The send button shows when the user turned it on in settings (or on mobile). */
  showSubmitButton?: boolean;
  /** False collapses the GIF and sticker buttons (narrow chat bars). */
  showAllButtons?: boolean;
  /** The Apps button (app commands and activities) for inputs with commands. */
  showAppLauncher?: boolean;
  /** What the Apps button opens. */
  renderAppLauncher?: (props: { close: () => void }) => ReactNode;
  /** The launcher is over the input, at the end of this. */
  appLauncherAnchorRef?: { current: Element | null };
}

interface AppLauncherButtonProps {
  renderLauncher: ChannelTextAreaButtonsProps['renderAppLauncher'];
  onClosed?: () => void;
  anchorRef: ChannelTextAreaButtonsProps['appLauncherAnchorRef'];
}

/** The Apps button: opens the app launcher over the input. */
export const AppLauncherButton = ({ renderLauncher, onClosed, anchorRef }: AppLauncherButtonProps) => {
  const text = useChatInputI18n();
  const [isOpen, setIsOpen] = useState(false);
  const { Component, events, play } = useLottieButton(appsAnimation, APP_LAUNCHER_MARKERS);

  const close = () => {
    setIsOpen(false);
    // The popout gives the focus back to the button in the next frame, this comes after it.
    if (onClosed != null) requestAnimationFrame(() => requestAnimationFrame(onClosed));
  };

  return (
    <Popout
      position="top"
      align="right"
      spacing={24}
      autoInvert
      clickTrap
      nudgeAlignIntoViewport
      animation={Popout.Animation.NONE}
      targetElementRef={anchorRef}
      shouldShow={isOpen}
      onRequestClose={(event) => {
        // The button closes it itself.
        const isOnButton = event?.target instanceof Element && event.target.closest(`.${APP_LAUNCHER_ENTRYPOINT}`);

        if (!isOnButton) close();
      }}
      renderPopout={() => renderLauncher?.({ close }) ?? null}
    >
      {() => (
        <div className={clsx(appLauncherStyles.buttonContainer, APP_LAUNCHER_ENTRYPOINT)}>
          <Clickable
            tabIndex={0}
            className={clsx(appLauncherStyles.button, isOpen && appLauncherStyles.buttonActive)}
            onClick={() => {
              if (isOpen) close();
              else setIsOpen(true);
              play();
            }}
            aria-label={text.APPS}
            aria-expanded={isOpen}
            aria-haspopup="dialog"
            focusProps={{ offset: { top: 4, bottom: 4, left: -4, right: -4 } }}
            {...events}
          >
            <Component />
          </Clickable>
        </div>
      )}
    </Popout>
  );
};

AppLauncherButton.displayName = 'AppLauncherButton';

/** The buttons right of the input: gift, GIF, sticker, emoji and send, as the input type allows. */
export const ChannelTextAreaButtons = memo(
  ({
    type,
    disabled = false,
    isEmpty = true,
    onSubmit,
    renderEmojiPicker,
    renderGifPicker,
    renderStickerPicker,
    onPicked,
    pickerRef,
    pickerWidth = MIN_EXPRESSION_PICKER_WIDTH,
    onPickerWidthChange,
    pickerAnchorRef,
    onGiftClick,
    showGiftButton = true,
    showGifButton = true,
    showStickerButton = true,
    showEmojiButton = true,
    showSubmitButton = false,
    showAllButtons = true,
    showAppLauncher = true,
    renderAppLauncher,
    appLauncherAnchorRef,
  }: ChannelTextAreaButtonsProps) => {
    const text = useChatInputI18n();
    const emojiPickerId = usePickerId();
    const [openView, setOpenView] = useState<ExpressionPickerView | null>(null);
    const [inputWidth, setInputWidth] = useState(Infinity);
    const view = useRenderWindow();
    const pickers = {
      gif: type.gifs?.allowSending ? renderGifPicker : undefined,
      sticker: type.stickers?.allowSending ? renderStickerPicker : undefined,
      emoji: renderEmojiPicker,
    };
    const shownView = disabled || openView == null || pickers[openView] == null ? null : openView;
    const closePicker = () => {
      setOpenView(null);
      // The popout gives the focus back to the button in the next frame, this comes after it.
      if (onPicked != null) requestAnimationFrame(() => requestAnimationFrame(onPicked));
    };
    const toggle = (next: ExpressionPickerView) => setOpenView((current) => (current === next ? null : next));
    useImperativeHandle(pickerRef, () => ({ toggle }), []);
    useEffect(() => {
      if (shownView == null) return;
      const measure = () => setInputWidth(pickerAnchorRef.current?.offsetParent?.clientWidth ?? Infinity);
      measure();
      view.addEventListener('resize', measure);
      return () => view.removeEventListener('resize', measure);
    }, [shownView, pickerAnchorRef, view]);
    const width = Math.max(Math.min(pickerWidth, inputWidth), MIN_EXPRESSION_PICKER_WIDTH);
    // While a command is picked only the emoji button stays, and only while an option that takes text is active.
    const commandStore = useEditorContext().applicationCommands?.store;
    useSyncExternalStore(commandStore?.subscribe ?? noSubscribe, commandStore?.getVersion ?? noVersion);
    const activeCommand = type.commands?.enabled ? (commandStore?.getActiveCommand() ?? null) : null;
    const activeOption = commandStore?.getActiveOption() ?? null;
    const commandAllowsEmoji =
      activeCommand == null || (activeOption != null && activeOption.type !== ApplicationCommandOptionType.ATTACHMENT);
    const buttons: ReactNode[] = [];
    if (type.gifts?.button != null && showGiftButton && !disabled && activeCommand == null)
      buttons.push(<GiftButton key="gift" onClick={onGiftClick} />);
    if (
      pickers.gif != null &&
      type.gifs?.button != null &&
      showGifButton &&
      showAllButtons &&
      !disabled &&
      activeCommand == null
    )
      buttons.push(
        <LottieButton
          key="gif"
          animationData={gifAnimation}
          label={text.GIF_BUTTON_LABEL}
          tooltip={text.CHAT_INPUT_BUTTON_INSERT_GIF}
          isActive={shownView === 'gif'}
          onClick={() => toggle('gif')}
        />,
      );
    if (
      pickers.sticker != null &&
      type.stickers?.button != null &&
      showStickerButton &&
      showAllButtons &&
      !disabled &&
      activeCommand == null
    )
      buttons.push(
        <LottieButton
          key="sticker"
          animationData={stickerAnimation}
          label={text.STICKER_BUTTON_LABEL}
          className={styles.stickerButton}
          isActive={shownView === 'sticker'}
          onClick={() => toggle('sticker')}
        />,
      );
    if (type.emojis?.button != null && showEmojiButton && !disabled && commandAllowsEmoji)
      buttons.push(
        <div key="emoji" className={clsx(EXPRESSION_PICKER_BUTTON, styles.buttonContainer)}>
          <EmojiButton
            className={styles.emojiButton}
            onClick={() => toggle('emoji')}
            active={shownView === 'emoji'}
            aria-controls={emojiPickerId}
          />
        </div>,
      );
    if (showAppLauncher && type.commands?.enabled && !disabled && activeCommand == null)
      buttons.push(
        <AppLauncherButton
          key="appLauncher"
          renderLauncher={renderAppLauncher}
          onClosed={onPicked}
          anchorRef={appLauncherAnchorRef}
        />,
      );
    if (type.submit?.button != null && (type.submit.ignorePreference || showSubmitButton))
      buttons.push(<SendButton key="submit" onClick={onSubmit} disabled={disabled || isEmpty} />);
    return (
      <Popout
        position="top"
        align="right"
        spacing={8}
        autoInvert
        clickTrap
        nudgeAlignIntoViewport
        targetElementRef={pickerAnchorRef}
        positionKey={String(width)}
        shouldShow={shownView != null}
        onRequestClose={(event) => {
          // These close it or go to their tab.
          const isOnButton = event?.target instanceof Element && event.target.closest(`.${EXPRESSION_PICKER_BUTTON}`);
          if (!isOnButton) setOpenView(null);
        }}
        renderPopout={() =>
          shownView != null && (
            <ExpressionPicker
              type={type}
              view={shownView}
              onViewChange={setOpenView}
              hasGifs={pickers.gif != null}
              hasStickers={pickers.sticker != null}
              width={width}
              onWidthChange={onPickerWidthChange}
            >
              {pickers[shownView]?.({ closePicker, width })}
            </ExpressionPicker>
          )
        }
      >
        {() => (buttons.length === 0 ? null : <div className={styles.buttons}>{buttons}</div>)}
      </Popout>
    );
  },
);

ChannelTextAreaButtons.displayName = 'ChannelTextAreaButtons';

const SendButton = memo(({ onClick, disabled = false }: { onClick?: () => void; disabled?: boolean }) => {
  const text = useChatInputI18n();
  return (
    <>
      <div className={sendStyles.separator} />
      <div className={sendStyles.container}>
        <div className={sendStyles.buttonContainer}>
          <ChannelTextAreaButton
            className={sendStyles.button}
            childClassName={clsx(sendStyles.buttonChild, {
              [sendStyles.disabled]: disabled,
              [sendStyles.activeButtonChild]: !disabled,
            })}
            onClick={onClick}
            disabled={disabled}
            isActive={false}
            noHover={disabled}
            aria-label={text.SEND_MESSAGE}
          >
            <SendMessageIcon size="xs" color="currentColor" className={sendStyles.sendIcon} />
          </ChannelTextAreaButton>
        </div>
      </div>
    </>
  );
});

SendButton.displayName = 'SendButton';
