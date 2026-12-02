import { fireEvent, render, screen } from '@testing-library/react-native';

import { AppServicesProvider, type AppServices } from '@/shared/presentation/app-services';

import { AuthFailure, type AuthGateway } from '../../application/ports';
import { SignInScreen } from '../sign-in-screen';

function renderWithGateway(gateway: Partial<AuthGateway>) {
  const services = { auth: { gateway } } as unknown as AppServices;
  return render(
    <AppServicesProvider services={services}>
      <SignInScreen />
    </AppServicesProvider>,
  );
}

describe('SignInScreen', () => {
  it('when the credentials are wrong, shows "Correo o contraseña incorrectos."', async () => {
    const signIn = jest.fn().mockRejectedValue(new AuthFailure('invalid_credentials'));
    await renderWithGateway({ signIn });

    await fireEvent.changeText(screen.getByLabelText('Correo'), 'ana@example.com');
    await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'mala');
    await fireEvent.press(screen.getByText('Iniciar sesión'));

    expect(await screen.findByText('Correo o contraseña incorrectos.')).toBeTruthy();
    expect(signIn).toHaveBeenCalledWith('ana@example.com', 'mala');
  });

  it('when both fields are empty, marks each one and does not call Supabase', async () => {
    const signIn = jest.fn();
    await renderWithGateway({ signIn });

    await fireEvent.press(screen.getByText('Iniciar sesión'));

    expect(await screen.findByText('Escribe tu correo.')).toBeTruthy();
    expect(screen.getByText('Escribe tu contraseña.')).toBeTruthy();
    expect(signIn).not.toHaveBeenCalled();
  });
});
